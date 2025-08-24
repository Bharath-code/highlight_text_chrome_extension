<script lang="ts">
  import { onMount } from 'svelte';
  import type { Highlight } from '../common/types';
  import { Storage } from '../common/storage';
  import SearchBar from './components/SearchBar.svelte';
  import HighlightList from './components/HighlightList.svelte';
  import SummaryModal from './components/SummaryModal.svelte';
  import EmptyState from './components/EmptyState.svelte';
  import LoadingSpinner from './components/LoadingSpinner.svelte';

  let highlights: Highlight[] = [];
  let filteredHighlights: Highlight[] = [];
  let searchQuery = '';
  let isLoading = true;
  let showSummaryModal = false;
  let selectedHighlights: Highlight[] = [];
  let hasApiKey = false;

  onMount(async () => {
    await loadHighlights();
    await checkApiKey();
    isLoading = false;
  });

  async function loadHighlights() {
    try {
      highlights = await Storage.getHighlights();
      filteredHighlights = highlights;
    } catch (error) {
      console.error('Failed to load highlights:', error);
    }
  }

  async function checkApiKey() {
    try {
      const apiKey = await Storage.getApiKey();
      hasApiKey = !!apiKey;
    } catch (error) {
      console.error('Failed to check API key:', error);
    }
  }

  function handleSearch(query: string) {
    searchQuery = query;
    if (!query.trim()) {
      filteredHighlights = highlights;
      return;
    }

    const lowercaseQuery = query.toLowerCase();
    filteredHighlights = highlights.filter(highlight => 
      highlight.text.toLowerCase().includes(lowercaseQuery) ||
      highlight.url.toLowerCase().includes(lowercaseQuery) ||
      highlight.title.toLowerCase().includes(lowercaseQuery)
    );
  }

  async function handleDelete(highlightId: string) {
    try {
      await Storage.deleteHighlight(highlightId);
      highlights = highlights.filter(h => h.id !== highlightId);
      filteredHighlights = filteredHighlights.filter(h => h.id !== highlightId);
    } catch (error) {
      console.error('Failed to delete highlight:', error);
    }
  }

  function handleSummarize(highlightsToSummarize: Highlight[]) {
    if (!hasApiKey) {
      openOptionsPage();
      return;
    }
    selectedHighlights = highlightsToSummarize;
    showSummaryModal = true;
  }

  function openOptionsPage() {
    chrome.runtime.openOptionsPage();
  }

  function closeSummaryModal() {
    showSummaryModal = false;
    selectedHighlights = [];
  }
</script>

<div class="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-950">
  <!-- Header -->
  <header class="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
    <div class="flex items-center justify-between mb-3">
      <h1 class="text-lg font-bold text-slate-900 dark:text-slate-100">Highlights</h1>
      <button 
        class="btn btn-ghost text-xs"
        on:click={openOptionsPage}
        title="Settings"
      >
        ⚙️
      </button>
    </div>
    <SearchBar on:search={(e) => handleSearch(e.detail)} />
  </header>

  <!-- Content -->
  <main class="flex-1 overflow-hidden">
    {#if isLoading}
      <div class="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    {:else if filteredHighlights.length === 0}
      <EmptyState 
        hasHighlights={highlights.length > 0}
        searchQuery={searchQuery}
      />
    {:else}
      <HighlightList 
        highlights={filteredHighlights}
        {hasApiKey}
        on:delete={(e) => handleDelete(e.detail)}
        on:summarize={(e) => handleSummarize(e.detail)}
      />
    {/if}
  </main>

  <!-- Footer -->
  <footer class="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
    <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
      <span>{highlights.length} highlight{highlights.length !== 1 ? 's' : ''}</span>
      {#if !hasApiKey}
        <button 
          class="text-brand-600 hover:text-brand-700 font-medium"
          on:click={openOptionsPage}
        >
          Add API Key
        </button>
      {/if}
    </div>
  </footer>
</div>

<!-- Summary Modal -->
{#if showSummaryModal}
  <SummaryModal 
    highlights={selectedHighlights}
    on:close={closeSummaryModal}
  />
{/if}

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
</style>