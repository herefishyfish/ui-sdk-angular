import { ChangeDetectionStrategy, Component, inject, Injectable, NO_ERRORS_SCHEMA, type ViewContainerRef } from '@angular/core';
import { ModalDialogParams, ModalDialogService } from '@nativescript/angular';
import {
  UI_PICKER_PANEL_REF,
  type UiPickerHost,
  UiPickerPanel,
  type UiPickerPanelRef,
  type UiPickerRequest,
  type UiPickerResult,
} from '@ui-sdk-angular/ui';
import { themeClasses } from '../ui-sdk-native';

@Component({
  selector: 'native-picker-page',
  imports: [UiPickerPanel],
  schemas: [NO_ERRORS_SCHEMA],
  providers: [
    {
      provide: UI_PICKER_PANEL_REF,
      useFactory: (params: ModalDialogParams): UiPickerPanelRef => ({
        request: params.context as UiPickerRequest,
        close: (result) => params.closeCallback(result),
      }),
      deps: [ModalDialogParams],
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <GridLayout [class]="theme" class="bg-background" androidOverflowEdge="none">
      <div class="text-foreground flex size-full flex-col px-4 pt-4 pb-6">
        <ui-picker-panel fullscreen />
      </div>
    </GridLayout>
  `,
})
class NativePickerScreen {
  protected readonly theme = themeClasses().join(' ');
}

/** Shows the picker's panel full screen with ModalDialogService; the Android back button cancels it. */
@Injectable({ providedIn: 'root' })
export class NativeScriptPickerHost implements UiPickerHost {
  private readonly _modal = inject(ModalDialogService);

  public open(request: UiPickerRequest, viewContainerRef: ViewContainerRef): Promise<UiPickerResult | undefined> {
    return this._modal.showModal(NativePickerScreen, {
      viewContainerRef,
      context: request,
      fullscreen: true,
      animated: true,
    });
  }
}
