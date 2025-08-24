<script lang="ts">
  export let hasHighlights: boolean = false;
  export let searchQuery: string = '';
</script>

<div class="flex flex-col items-center justify-center h-full p-8 text-center">
  {#if searchQuery}
    <!-- No search results -->
    <div class="text-slate-400 dark:text-slate-500 mb-4">
      <svg class="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <h3 class="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
      No results found
    </h3>
    <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
      No highlights match your search for "{searchQuery}"
    </p>
    <p class="text-xs text-slate-400 dark:text-slate-500">
      Try adjusting your search terms
    </p>
  {:else if hasHighlights}
    <!-- Has highlights but filtered out -->
    <div class="text-slate-400 dark:text-slate-500 mb-4">
      <svg class="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>
    <h3 class="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
      All highlights filtered
    </h3>
    <p class="text-sm text-slate-500 dark:text-slate-400">
      Clear your search to see all highlights
    </p>
  {:else}
    <!-- No highlights at all -->
    <div class="text-slate-400 dark:text-slate-500 mb-4">
      <svg class="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      </svg>
    </div>
    <h3 class="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
      No highlights yet
    </h3>
    <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
      Start highlighting text on any webpage to save it here
    </p>
    <div class="text-xs text-slate-400 dark:text-slate-500 space-y-1">
      <p>• Select text on any webpage</p>
      <p>• Click the "Save Highlight" button</p>
      <p>• View and manage your highlights here</p>
    </div>
  {/if}
</div>