<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import type { Highlight } from '../../common/types';
  import { formatDate, truncateText } from '../../common/storage';
  
  export let highlight: Highlight;
  export let hasApiKey: boolean;
  export let isSelected: boolean = false;
  export let isSelectionMode: boolean = false;
  
  const dispatch = createEventDispatcher<{
    select: void;
    delete: void;
    summarize: void;
  }>();
  
  let showFullText = false;
  
  function toggleFullText() {
    showFullText = !showFullText;
  }
  
  function openUrl() {
    if (!isSelectionMode && typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: highlight.url });
    }
  }
  
  function handleClick() {
    if (isSelectionMode) {
      dispatch('select');
    } else {
      openUrl();
    }
  }
  
  function handleDelete(event: Event) {
    event.stopPropagation();
    dispatch('delete');
  }
  
  function handleSummarize(event: Event) {
    event.stopPropagation();
    dispatch('summarize');
  }
  
  function handleSelect(event: Event) {
    event.stopPropagation();
    dispatch('select');
  }
  
  $: displayText = showFullText ? highlight.text : truncateText(highlight.text, 150);
  $: needsTruncation = highlight.text.length > 150;
</script>

<div 
  class="card p-3 cursor-pointer transition-all duration-200 hover:shadow-md animate-fade-in"
  class:ring-2={isSelected}
  class:ring-brand-500={isSelected}
  class:bg-brand-50={isSelected}
  class:selected={isSelected}
  on:click={handleClick}
  on:keydown={(e) => e.key === 'Enter' && handleClick()}
  role="button"
  tabindex="0"
>
  <!-- Header -->
  <div class="flex items-start justify-between gap-2 mb-2">
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2 mb-1">
        {#if isSelectionMode}
          <input 
            type="checkbox" 
            checked={isSelected}
            on:change={handleSelect}
            class="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
        {/if}
        {#if highlight.favicon}
          <img 
            src={highlight.favicon} 
            alt="" 
            class="w-4 h-4 rounded-sm flex-shrink-0"
            loading="lazy"
          />
        {/if}
        <h3 class="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
          {highlight.title}
        </h3>
      </div>
      <p class="text-xs text-slate-500 dark:text-slate-400 truncate">
        {new URL(highlight.url).hostname}
      </p>
    </div>
    
    {#if !isSelectionMode}
      <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {#if hasApiKey}
          <button 
            on:click={handleSummarize}
            class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-brand-600"
            title="Summarize"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
        {/if}
        <button 
          on:click={handleDelete}
          class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-red-600"
          title="Delete"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    {/if}
  </div>
  
  <!-- Content -->
  <div class="mb-2">
    <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
      {displayText}
    </p>
    {#if needsTruncation}
      <button 
        on:click={(e) => { e.stopPropagation(); toggleFullText(); }}
        class="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 mt-1"
      >
        {showFullText ? 'Show less' : 'Show more'}
      </button>
    {/if}
  </div>
  
  <!-- Footer -->
  <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
    <span class="badge">
      {formatDate(highlight.createdAt)}
    </span>
    <span class="text-xs">
      {highlight.text.length} chars
    </span>
  </div>
</div>

<style>
  .card:hover .group-hover\:opacity-100 {
    opacity: 1;
  }
  
  .selected {
    @apply dark:bg-slate-800/50;
  }
</style>