<script lang="ts">
  import { onMount } from 'svelte';
  import { Storage } from '../common/storage';
  
  let apiKey = '';
  let isLoading = true;
  let isSaving = false;
  let message = '';
  let messageType: 'success' | 'error' | 'warning' | '' = '';
  let showApiKey = false;
  
  onMount(async () => {
    await loadApiKey();
    isLoading = false;
  });
  
  async function loadApiKey() {
    try {
      const savedKey = await Storage.getApiKey();
      if (savedKey) {
        apiKey = savedKey;
      }
    } catch (error) {
      console.error('Failed to load API key:', error);
      showMessage('Failed to load saved API key', 'error');
    }
  }
  
  async function saveApiKey() {
    if (!apiKey.trim()) {
      showMessage('Please enter an API key', 'warning');
      return;
    }
    
    if (!apiKey.startsWith('sk-')) {
      showMessage('Invalid API key format. OpenAI API keys start with "sk-"', 'error');
      return;
    }
    
    isSaving = true;
    
    try {
      // Test the API key
      const testResponse = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      if (!testResponse.ok) {
        throw new Error('Invalid API key or network error');
      }
      
      await Storage.setApiKey(apiKey);
      showMessage('API key saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save API key:', error);
      showMessage('Failed to save API key. Please check if the key is valid.', 'error');
    } finally {
      isSaving = false;
    }
  }
  
  async function removeApiKey() {
    try {
      await Storage.setApiKey('');
      apiKey = '';
      showMessage('API key removed successfully', 'success');
    } catch (error) {
      console.error('Failed to remove API key:', error);
      showMessage('Failed to remove API key', 'error');
    }
  }
  
  function showMessage(text: string, type: 'success' | 'error' | 'warning') {
    message = text;
    messageType = type;
    setTimeout(() => {
      message = '';
      messageType = '';
    }, 5000);
  }
  
  function toggleApiKeyVisibility() {
    showApiKey = !showApiKey;
  }
  
  function openApiKeyHelp() {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'https://platform.openai.com/api-keys' });
    }
  }
</script>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950">
  <div class="max-w-2xl mx-auto py-12 px-6">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
        Highlight Saver Settings
      </h1>
      <p class="text-slate-600 dark:text-slate-400">
        Configure your OpenAI API key to enable AI-powered summarization
      </p>
    </div>
    
    {#if isLoading}
      <div class="card p-8 text-center">
        <div class="animate-spin w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p class="text-slate-600 dark:text-slate-400">Loading settings...</p>
      </div>
    {:else}
      <!-- API Key Configuration -->
      <div class="card p-6 mb-6 animate-fade-in">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-slate-900 dark:text-slate-100">
            OpenAI API Key
          </h2>
          <button 
            on:click={openApiKeyHelp}
            class="text-brand-600 hover:text-brand-700 text-sm font-medium"
          >
            Get API Key →
          </button>
        </div>
        
        <div class="space-y-4">
          <div>
            <label for="apiKey" class="label">
              API Key
            </label>
            <div class="relative">
              <input
                id="apiKey"
                bind:value={apiKey}
                type={showApiKey ? 'text' : 'password'}
                placeholder="sk-..."
                class="input pr-12"
                disabled={isSaving}
              />
              <button
                type="button"
                on:click={toggleApiKeyVisibility}
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                {#if showApiKey}
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                {:else}
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                {/if}
              </button>
            </div>
            <p class="help-text">
              Your OpenAI API key is stored locally and never shared. It's used to generate summaries of your highlights.
            </p>
          </div>
          
          <div class="flex gap-3">
            <button 
              on:click={saveApiKey}
              disabled={isSaving || !apiKey.trim()}
              class="btn btn-primary flex-1"
            >
              {#if isSaving}
                <svg class="animate-spin w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              {:else}
                Save API Key
              {/if}
            </button>
            
            {#if apiKey}
              <button 
                on:click={removeApiKey}
                class="btn btn-danger"
                disabled={isSaving}
              >
                Remove
              </button>
            {/if}
          </div>
        </div>
      </div>
      
      <!-- Status Message -->
      {#if message}
        <div class="alert alert-{messageType} mb-6 animate-fade-in">
          <div class="flex items-center">
            {#if messageType === 'success'}
              <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            {:else if messageType === 'error'}
              <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            {:else if messageType === 'warning'}
              <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            {/if}
            {message}
          </div>
        </div>
      {/if}
      
      <!-- Information Card -->
      <div class="card p-6 animate-fade-in">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
          About AI Summarization
        </h3>
        <div class="space-y-3 text-sm text-slate-600 dark:text-slate-400">
          <p>
            With an OpenAI API key, you can generate intelligent summaries of your saved highlights using GPT-3.5 Turbo.
          </p>
          <ul class="list-disc list-inside space-y-1 ml-4">
            <li>Summarize multiple highlights at once</li>
            <li>Get key insights and main points extracted automatically</li>
            <li>Your API key is stored securely in your browser's local storage</li>
            <li>API usage is billed directly by OpenAI based on your usage</li>
          </ul>
          <p class="text-xs text-slate-500 dark:text-slate-500 mt-4">
            Don't have an API key? Visit <a href="https://platform.openai.com/api-keys" target="_blank" class="text-brand-600 hover:text-brand-700">OpenAI's platform</a> to create one.
          </p>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
</style>