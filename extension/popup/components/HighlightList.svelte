<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { Highlight } from '../../common/types';
  import HighlightItem from './HighlightItem.svelte';
  
  export let highlights: Highlight[];
  export let hasApiKey: boolean;
  
  const dispatch = createEventDispatcher<{
    delete: string;
    summarize: Highlight[];
  }>();
  
  let selectedHighlights = new Set<string>();
  let isSelectionMode = false;
  
  function toggleSelection(highlightId: string) {
    if (selectedHighlights.has(highlightId)) {
      selectedHighlights.delete(highlightId);
    } else {
      selectedHighlights.add(highlightId);
    }
    selectedHighlights = selectedHighlights;
    
    if (selectedHighlights.size === 0) {
      isSelectionMode = false;
    }
  }
  
  function startSelectionMode() {
    isSelectionMode = true;
  }
  
  function cancelSelection() {
    selectedHighlights.clear();
    selectedHighlights = selectedHighlights;
    isSelectionMode = false;
  }
  
  function selectAll() {
    highlights.forEach(h => selectedHighlights.add(h.id));
    selectedHighlights = selectedHighlights;
  }
  
  function summarizeSelected() {
    const highlightsToSummarize = highlights.filter(h => selectedHighlights.has(h.id));
    dispatch('summarize', highlightsToSummarize);
    cancelSelection();
  }
  
  function deleteSelected() {
    selectedHighlights.forEach(id => {
      dispatch('delete', id);
    });
    cancelSelection();
  }
  
  function handleDelete(highlightId: string) {
    dispatch('delete', highlightId);
  }
  
  function handleSummarize(highlight: Highlight) {
    dispatch('summarize', [highlight]);
  }
</script>

<div class="flex flex-col h-full">
  <!-- Selection toolbar -->
  {#if isSelectionMode}
    <div class="p-3 bg-brand-50 dark:bg-brand-950/20 border-b border-brand-200 dark:border-brand-800">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium text-brand-700 dark:text-brand-300">
            {selectedHighlights.size} selected
          </span>
          <button 
            on:click={selectAll}
            class="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            Select all
          </button>
        </div>
        <div class="flex items-center gap-2">
          {#if hasApiKey && selectedHighlights.size > 0}
            <button 
              on:click={summarizeSelected}
              class="btn btn-primary text-xs px-2 py-1"
            >
              Summarize
            </button>
          {/if}
          <button 
            on:click={deleteSelected}
            class="btn btn-danger text-xs px-2 py-1"
            disabled={selectedHighlights.size === 0}
          >
            Delete
          </button>
          <button 
            on:click={cancelSelection}
            class="btn btn-ghost text-xs px-2 py-1"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  {:else}
    <!-- Action toolbar -->
    <div class="p-3 border-b border-slate-200 dark:border-slate-800">
      <div class="flex items-center justify-between">
        <span class="text-sm text-slate-600 dark:text-slate-400">
          {highlights.length} highlight{highlights.length !== 1 ? 's' : ''}
        </span>
        <div class="flex items-center gap-2">
          {#if hasApiKey && highlights.length > 1}
            <button 
              on:click={() => dispatch('summarize', highlights)}
              class="btn btn-primary text-xs px-2 py-1"
            >
              Summarize All
            </button>
          {/if}
          {#if highlights.length > 0}
            <button 
              on:click={startSelectionMode}
              class="btn btn-ghost text-xs px-2 py-1"
            >
              Select
            </button>
          {/if}
        </div>
      </div>
    </div>
  {/if}
  
  <!-- Highlights list -->
  <div class="flex-1 overflow-y-auto scrollbar-thin">
    <div class="p-3 space-y-3">
      {#each highlights as highlight (highlight.id)}
        <HighlightItem 
          {highlight}
          {hasApiKey}
          isSelected={selectedHighlights.has(highlight.id)}
          {isSelectionMode}
          on:select={() => toggleSelection(highlight.id)}
          on:delete={() => handleDelete(highlight.id)}
          on:summarize={() => handleSummarize(highlight)}
        />
      {/each}
    </div>
  </div>
</div>