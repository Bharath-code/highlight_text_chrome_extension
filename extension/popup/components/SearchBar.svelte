<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  const dispatch = createEventDispatcher<{ search: string }>();
  
  let searchValue = '';
  let searchInput: HTMLInputElement;
  
  function handleInput() {
    dispatch('search', searchValue);
  }
  
  function clearSearch() {
    searchValue = '';
    dispatch('search', '');
    searchInput?.focus();
  }
  
  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      clearSearch();
    }
  }
</script>

<div class="relative">
  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
    <svg class="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  </div>
  
  <input
    bind:this={searchInput}
    bind:value={searchValue}
    on:input={handleInput}
    on:keydown={handleKeydown}
    type="text"
    placeholder="Search highlights..."
    class="input pl-10 pr-10 text-sm"
  />
  
  {#if searchValue}
    <button
      on:click={clearSearch}
      class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
      title="Clear search"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  {/if}
</div>