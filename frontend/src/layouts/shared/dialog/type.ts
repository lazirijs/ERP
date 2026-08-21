import type { ConfirmDialogParams } from '@/services/dialog/confirm';
import type { FormItemRule } from 'element-plus'

export type DialogType<T> = { 
    form: { 
        data: T, 
        rules: Record<keyof T, FormItemRule | FormItemRule[]> 
    }, 
    confirmDialog: ConfirmDialogParams, 
    submit: (data: any) => Promise<any> 
}