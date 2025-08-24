<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import type { Highlight } from '../../common/types';
  import { Storage } from '../../common/storage';
  import LoadingSpinner from './LoadingSpinner.svelte';
  
  export let highlights: Highlight[];
  
  const dispatch = createEventDispatcher<{ close: void }>();
  
  let isLoading = false;
  let summary = '';
  let error = '';
  let modalElement: HTMLDivElement;
  
  onMount(() => {
    generateSummary();
    
    // Focus trap
    const focusableElements = modalElement.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
    
    function handleTabKey(e: KeyboardEvent) {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    }
    
    modalElement.addEventListener('keydown', handleTabKey);
    firstElement?.focus();
    
    return () => {
      modalElement.removeEventListener('keydown', handleTabKey);
    };
  });
  
  async function generateSummary() {
    isLoading = true;
    error = '';
    
    try {
      const apiKey = await Storage.getApiKey();
      if (!apiKey) {
        throw new Error('OpenAI API key not found. Please add it in settings.');
      }
      
      const combinedText = highlights.map(h => h.text).join('\n\n');
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that creates concise, well-structured summaries of highlighted text. Focus on key insights, main points, and actionable information.'
            },
            {
              role: 'user',
              content: `Please provide a comprehensive summary of the following highlighted text:\n\n${combinedText}`
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
      }
      
      const data = await response.json();
      summary = data.choices[0]?.message?.content || 'No summary generated.';
      
    } catch (err) {
      console.error('Summary generation failed:', err);
      error = err instanceof Error ? err.message : 'Failed to generate summary';
    } finally {
      isLoading = false;
    }
  }
  
  function handleClose() {
    dispatch('close');
  }
  
  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  }
  
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      handleClose();
    }
  }
  
  function copyToClipboard() {
    navigator.clipboard.writeText(summary);
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<!-- Modal backdrop -->
<div 
  class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
  on:click={handleBackdropClick}
  bind:this={modalElement}
>
  <!-- Modal content -->
  <div class="card w-full max-w-2xl max-h-[80vh] flex flex-col animate-fade-in">
    <!-- Header -->
    <div class="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-slate-100">
        Summary
        <span class="text-sm font-normal text-slate-500 dark:text-slate-400 ml-2">
          ({highlights.length} highlight{highlights.length !== 1 ? 's' : ''})
        </span>
      </h2>
      <button 
        on:click={handleClose}
        class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        title="Close"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
    
    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-4">
      {#if isLoading}
        <div class="flex items-center justify-center py-8">
          <LoadingSpinner />
          <span class="ml-3 text-slate-600 dark:text-slate-400">Generating summary...</span>
        </div>
      {:else if error}
        <div class="text-center py-8">
          <div class="text-red-500 mb-2">
            <svg class="w-8 h-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button 
            on:click={generateSummary}
            class="btn btn-primary"
          >
            Try Again
          </button>
        </div>
      {:else if summary}
        <div class="prose prose-slate dark:prose-invert max-w-none">
          <div class="whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed">
            {summary}
          </div>
        </div>
      {/if}
    </div>
    
    <!-- Footer -->
    {#if summary && !isLoading && !error}
      <div class="flex items-center justify-between p-4 border-t border-slate-200 dark:border-slate-800">
        <div class="text-xs text-slate-500 dark:text-slate-400">
          Generated by OpenAI GPT-3.5
        </div>
        <div class="flex items-center gap-2">
          <button 
            on:click={copyToClipboard}
            class="btn btn-ghost text-sm"
            title="Copy to clipboard"
          >
            <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy
          </button>
          <button 
            on:click={handleClose}
            class="btn btn-primary"
          >
            Close
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>