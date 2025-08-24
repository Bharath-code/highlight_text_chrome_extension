// Inline utility functions to avoid ES module imports
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
  } catch {
    return '';
  }
}

function truncateText(text: string, maxLength: number = 600): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

// Inline type definitions
interface Highlight {
  id: string;
  url: string;
  title: string;
  text: string;
  contextBefore?: string;
  contextAfter?: string;
  pageFavicon?: string;
  color?: string;
  createdAt: number; // epoch ms
  timestamp: string;
  favicon?: string;
}

interface SaveHighlightMessage {
  type: 'SAVE_HIGHLIGHT';
  payload: Highlight;
}

class HighlightTooltip {
  private tooltip: HTMLElement | null = null;
  private shadowRoot: ShadowRoot | null = null;
  private currentSelection: Selection | null = null;
  private isVisible = false;

  constructor() {
    this.init();
  }

  private init() {
    document.addEventListener("mouseup", this.handleMouseUp.bind(this));
    document.addEventListener("keydown", this.handleKeyDown.bind(this));
    document.addEventListener("scroll", this.hideTooltip.bind(this));
    window.addEventListener("resize", this.hideTooltip.bind(this));
  }

  private handleMouseUp(event: MouseEvent) {
    // Small delay to ensure selection is finalized
    setTimeout(() => {
      const selection = window.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        selection.toString().trim().length > 0
      ) {
        this.showTooltip(selection, event);
      } else {
        this.hideTooltip();
      }
    }, 10);
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!this.isVisible) return;

    if (event.key === "Escape") {
      event.preventDefault();
      this.hideTooltip();
    } else if (event.key === "Enter") {
      event.preventDefault();
      this.saveHighlight();
    }
  }

  private showTooltip(selection: Selection, event: MouseEvent) {
    this.currentSelection = selection;
    this.createTooltip();
    this.positionTooltip(event);
    this.isVisible = true;
  }

  private createTooltip() {
    if (this.tooltip) {
      this.tooltip.remove();
    }

    // Create container with Shadow DOM
    this.tooltip = document.createElement("div");
    this.tooltip.style.cssText = `
      position: fixed;
      z-index: 2147483647;
      pointer-events: none;
    `;

    this.shadowRoot = this.tooltip.attachShadow({ mode: "closed" });

    // Create tooltip content
    const tooltipContent = document.createElement("div");
    tooltipContent.style.cssText = `
      background: #1f2937;
      color: white;
      padding: 8px 12px;
      border-radius: 8px;
      box-shadow: 0 8px 30px rgba(0,0,0,0.3);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      pointer-events: auto;
      animation: slideIn 120ms ease-out;
      transform-origin: bottom center;
    `;

    const saveButton = document.createElement("button");
    saveButton.textContent = "Save";
    saveButton.style.cssText = `
      background: #fbbf24;
      color: #1f2937;
      border: none;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 120ms ease;
    `;

    const closeButton = document.createElement("button");
    closeButton.textContent = "×";
    closeButton.style.cssText = `
      background: transparent;
      color: #9ca3af;
      border: none;
      padding: 0;
      width: 20px;
      height: 20px;
      border-radius: 4px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 120ms ease;
    `;

    // Add hover effects
    saveButton.addEventListener("mouseenter", () => {
      saveButton.style.background = "#f59e0b";
      saveButton.style.transform = "scale(1.05)";
    });
    saveButton.addEventListener("mouseleave", () => {
      saveButton.style.background = "#fbbf24";
      saveButton.style.transform = "scale(1)";
    });

    closeButton.addEventListener("mouseenter", () => {
      closeButton.style.background = "#374151";
      closeButton.style.color = "#ffffff";
    });
    closeButton.addEventListener("mouseleave", () => {
      closeButton.style.background = "transparent";
      closeButton.style.color = "#9ca3af";
    });

    // Add animation keyframes
    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.95);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;

    saveButton.addEventListener("click", () => this.saveHighlight());
    closeButton.addEventListener("click", () => this.hideTooltip());

    tooltipContent.appendChild(document.createTextNode("Highlight"));
    tooltipContent.appendChild(saveButton);
    tooltipContent.appendChild(closeButton);

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(tooltipContent);
    document.body.appendChild(this.tooltip);
  }

  private positionTooltip(event: MouseEvent) {
    if (!this.tooltip) return;

    const tooltipRect = this.tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = event.clientX;
    let y = event.clientY - 60; // Position above cursor

    // Adjust horizontal position if tooltip would overflow
    if (x + tooltipRect.width > viewportWidth - 10) {
      x = viewportWidth - tooltipRect.width - 10;
    }
    if (x < 10) {
      x = 10;
    }

    // Adjust vertical position if tooltip would overflow
    if (y < 10) {
      y = event.clientY + 20; // Position below cursor instead
    }

    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
  }

  private async saveHighlight() {
    if (!this.currentSelection || !this.tooltip) return;

    const selectedText = this.currentSelection.toString().trim();
    if (!selectedText) return;

    // Get context around selection
    const range = this.currentSelection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const textContent = container.textContent || "";
    const selectedStart = textContent.indexOf(selectedText);

    const contextBefore =
      selectedStart > 0
        ? textContent
            .substring(Math.max(0, selectedStart - 100), selectedStart)
            .trim()
        : undefined;

    const contextAfter =
      selectedStart + selectedText.length < textContent.length
        ? textContent
            .substring(
              selectedStart + selectedText.length,
              selectedStart + selectedText.length + 100
            )
            .trim()
        : undefined;

    const now = Date.now();
    const highlight: Highlight = {
      id: generateId(),
      url: window.location.href,
      title: document.title,
      text: truncateText(selectedText),
      contextBefore,
      contextAfter,
      pageFavicon: getFaviconUrl(window.location.href),
      createdAt: now,
      timestamp: new Date(now).toISOString(),
    };

    // Show saving state
    const saveButton = this.shadowRoot?.querySelector("button");
    if (saveButton) {
      saveButton.textContent = "Saving...";
      saveButton.style.background = "#10b981";
    }

    try {
      const message: SaveHighlightMessage = {
        type: "SAVE_HIGHLIGHT",
        payload: highlight,
      };

      await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(message, (response) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else if (response?.success) {
            resolve(response);
          } else {
            reject(new Error(response?.error || "Failed to save highlight"));
          }
        });
      });

      // Show success state
      if (saveButton) {
        saveButton.textContent = "Saved ✓";
        saveButton.style.background = "#10b981";
      }

      // Hide tooltip after brief delay
      setTimeout(() => {
        this.hideTooltip();
      }, 1000);
    } catch (error) {
      console.error("Failed to save highlight:", error);

      // Show error state
      if (saveButton) {
        saveButton.textContent = "Error";
        saveButton.style.background = "#ef4444";
      }

      // Reset after delay
      setTimeout(() => {
        if (saveButton) {
          saveButton.textContent = "Save";
          saveButton.style.background = "#fbbf24";
        }
      }, 2000);
    }
  }

  private hideTooltip() {
    if (this.tooltip) {
      this.tooltip.remove();
      this.tooltip = null;
      this.shadowRoot = null;
    }
    this.currentSelection = null;
    this.isVisible = false;
  }
}

// Initialize the tooltip when the page loads
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    new HighlightTooltip();
  });
} else {
  new HighlightTooltip();
}