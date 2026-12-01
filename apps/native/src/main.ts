// organize-imports-ignore
// native-globals must evaluate before any @ui-sdk/core module.
import '../../../packages/ui/native/native-globals';
import { importProvidersFrom, provideZonelessChangeDetection } from '@angular/core';
import { FontIconModule } from 'nativescript-fonticon/angular';
import lucideCss from 'lucide-static/font/lucide.css?raw';
import { install as installDrawer } from '@nativescript-community/ui-drawer';
import { install as installBottomSheet } from '@nativescript-community/ui-bottomsheet';
import { bootstrapApplication, registerElement, runNativeScriptAngularApp } from '@nativescript/angular';
import { BottomNavigation } from '@nativescript-community/ui-bottom-navigation';
import { TabContentItem, TabStrip, TabStripItem } from '@nativescript-community/ui-core-tabs';
import { Tabs } from '@nativescript-community/ui-tabs';
import { provideFileRouter, provideMarkdownLiveCode } from '@ui-sdk-angular/analog-native';
import { installMasonKit } from '@triniwiz/nativescript-masonkit/angular';
import { AppComponent } from './app/app.component';
import { NsLiveDemo } from './app/markdown/live-demo';
import { provideUiSdkNativeScript, registerUiSdkNativeElements } from '../../../packages/ui/native/ui-sdk-native';
import { registerCommaSeparatedItems, registerCoreElementAliases } from '../../../packages/ui/native/core-elements';
import { installSelectionHaptics } from '../../../packages/ui/native/selection-haptics';
import { registerNativeElements } from '../../../packages/ui/native/native-elements';
import { installNativeDialogs } from '../../../packages/ui/native/native-elements/dialogs';
import { NativeTextField } from '../../../packages/ui/native/native-elements/text-field';
import { NativeTextView } from '../../../packages/ui/native/native-elements/text-view';
import { View } from '@triniwiz/nativescript-masonkit';

View.preflight = true;

registerCoreElementAliases();
registerCommaSeparatedItems();
installMasonKit({
  componentHosts: {
    passthrough: [/-page$/, /^(demo-code-tabs|ui-demo|ui-demo-body|guide-list)$/],
  },
});
registerUiSdkNativeElements();
registerNativeElements({ input: NativeTextField, textarea: NativeTextView });
installNativeDialogs();
registerElement('BottomNavigation', () => BottomNavigation);
registerElement('Tabs', () => Tabs);
registerElement('TabStrip', () => TabStrip);
registerElement('TabStripItem', () => TabStripItem);
registerElement('TabContentItem', () => TabContentItem);
installDrawer();
installBottomSheet();
installSelectionHaptics();

runNativeScriptAngularApp({
  appModuleBootstrap: () =>
    bootstrapApplication(AppComponent, {
      providers: [
        importProvidersFrom(FontIconModule.forRoot({ icon: lucideCss })),
        provideFileRouter(),
        provideZonelessChangeDetection(),
        provideUiSdkNativeScript(),
        provideMarkdownLiveCode(NsLiveDemo),
      ],
    }),
});
