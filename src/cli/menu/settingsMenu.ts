import inquirer from 'inquirer';
import chalk from 'chalk';
import { AIProvider, Settings } from '../../ai/types.js';
import { settingsManager, loadSettings } from '../../settings/settings.js';
import { getProviderList, requiresApiKey, requiresEndpoint, PROVIDER_INFO } from '../../ai/providers.js';
import { testConnection } from '../../ai/client.js';
import { printLogo } from './logo.js';
import { rerender } from '../../helpers/index.js';

export async function showSettingsMenu(): Promise<void> {
  rerender();
  printLogo();
  const settings = loadSettings();
  let exitSettings = false;
  
  while (!exitSettings) {
    const providerInfo = PROVIDER_INFO[settings.aiProvider];
    const currentConfig = settings.providers[settings.aiProvider];
    
    const inputMethodDisplay = settings.inputMethod === 'keyboard' ? 'Keyboard    ' : 'Arrow Keys  ';
    const providerDisplay = providerInfo.name.padEnd(15);
    const apiKeyDisplay = currentConfig.apiKey ? '***configured***'.padEnd(18) : '';
    const modelDisplay = (currentConfig.model || '(not set)').padEnd(21);
    const endpointDisplay = (currentConfig.endpoint || '(not set)').padEnd(18);
    
    let message = '╔══════════════════════════════╗\n║        SETTINGS              ║\n╠══════════════════════════════╣\n';
    message += `║ Input Method: ${inputMethodDisplay}   ║\n`;
    message += `║ AI Provider: ${providerDisplay} ║\n`;
    if (requiresApiKey(settings.aiProvider)) {
      message += `║ API Key: ${apiKeyDisplay} ║\n`;
    }
    message += `║ Model: ${modelDisplay} ║\n`;
    if (requiresEndpoint(settings.aiProvider)) {
      message += `║ Endpoint: ${endpointDisplay} ║\n`;
    }
    message += '╠══════════════════════════════╣';
    
    const { choice } = await inquirer.prompt([
      {
        type: 'list',
        name: 'choice',
        message: chalk.bold.cyan(message),
        choices: [
          { name: '  Input Method', value: 'inputMethod' },
          { name: '  AI Provider', value: 'aiProvider' },
          ...(requiresApiKey(settings.aiProvider) ? [{ name: '  API Key', value: 'apiKey' }] : []),
          { name: '  Model', value: 'model' },
          ...(requiresEndpoint(settings.aiProvider) ? [{ name: '  Custom Endpoint', value: 'endpoint' }] : []),
          new inquirer.Separator('══════════════════════════════'),
          { name: '  Test Connection', value: 'testConnection' },
          new inquirer.Separator('══════════════════════════════'),
          { name: '  Back', value: 'back' }
        ],
        prefix: '║ ',
        suffix: ' ║'
      }
    ]);
    
    switch (choice) {
      case 'inputMethod':
        await configureInputMethod(settings);
        break;
      case 'aiProvider':
        await configureProvider(settings);
        break;
      case 'apiKey':
        await configureApiKey(settings);
        break;
      case 'model':
        await configureModel(settings);
        break;
      case 'endpoint':
        await configureEndpoint(settings);
        break;
      case 'testConnection':
        await testConnectionSettings(settings);
        break;
      case 'back':
        exitSettings = true;
        break;
    }
  }
}

async function configureInputMethod(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  const { inputMethod } = await inquirer.prompt([
    {
      type: 'list',
      name: 'inputMethod',
      message: 'Select Input Method:',
      choices: [
        { name: 'Keyboard (type moves)', value: 'keyboard' },
        { name: 'Arrow Keys (cursor navigation)', value: 'arrow' }
      ]
    }
  ]);
  
  settingsManager.setSetting('inputMethod', inputMethod);
}

async function configureProvider(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  const providers = getProviderList();
  
  const { provider } = await inquirer.prompt<{ provider: AIProvider }>([
    {
      type: 'list',
      name: 'provider',
      message: 'Select AI Provider:',
      choices: providers.map(p => ({ name: p.name, value: p.value }))
    }
  ]);
  
  settingsManager.setSetting('aiProvider', provider);
  
  const info = PROVIDER_INFO[provider];
  if (info.defaultModel) {
    const currentSettings = loadSettings();
    const config = { ...currentSettings.providers[provider], model: info.defaultModel };
    settingsManager.setSetting('providers', {
      ...currentSettings.providers,
      [provider]: config
    });
  }
}

async function configureApiKey(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  const { apiKey } = await inquirer.prompt([
    {
      type: 'password',
      name: 'apiKey',
      message: 'Enter API Key:',
      mask: '*'
    }
  ]);
  
  const currentSettings = loadSettings();
  settingsManager.setSetting('providers', {
    ...currentSettings.providers,
    [currentSettings.aiProvider]: {
      ...currentSettings.providers[currentSettings.aiProvider],
      apiKey
    }
  });
}

async function configureModel(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  const currentSettings = loadSettings();
  const config = currentSettings.providers[currentSettings.aiProvider];
  const info = PROVIDER_INFO[currentSettings.aiProvider];
  
  const { model } = await inquirer.prompt([
    {
      type: 'input',
      name: 'model',
      message: 'Enter Model Name:',
      default: info.defaultModel,
      validate: (input: string) => {
        if (!input.trim()) return 'Model name is required';
        return true;
      }
    }
  ]);
  
  settingsManager.setSetting('providers', {
    ...currentSettings.providers,
    [currentSettings.aiProvider]: {
      ...config,
      model
    }
  });
}

async function configureEndpoint(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  const currentSettings = loadSettings();
  const config = currentSettings.providers[currentSettings.aiProvider];
  
  const { endpoint } = await inquirer.prompt([
    {
      type: 'input',
      name: 'endpoint',
      message: 'Enter Custom Endpoint:',
      default: config.endpoint,
      validate: (input: string) => {
        if (!input.trim()) return 'Endpoint is required';
        return true;
      }
    }
  ]);
  
  settingsManager.setSetting('providers', {
    ...currentSettings.providers,
    [currentSettings.aiProvider]: {
      ...config,
      endpoint
    }
  });
}

async function testConnectionSettings(settings: Settings): Promise<void> {
  rerender();
  printLogo();
  console.log(chalk.yellow('\nTesting connection...'));
  
  const result = await testConnection(settings.aiProvider);
  
  if (result.success) {
    console.log(chalk.green(`\n✓ ${result.message}`));
  } else {
    console.log(chalk.red(`\n✗ ${result.message}`));
  }
  
  await inquirer.prompt([
    {
      type: 'input',
      name: 'continue',
      message: chalk.gray('\nPress Enter to continue...')
    }
  ]);
}
