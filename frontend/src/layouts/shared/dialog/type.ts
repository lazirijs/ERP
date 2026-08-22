import type { ConfirmDialogParams } from '@/services/dialog/confirm';
import type { FormItemRule } from 'element-plus'

export type ConfigDialogType<T> = { 
    form: { 
        data: T, 
        rules: Record<keyof T, FormItemRule | FormItemRule[]> 
    }, 
    load?: () => Promise<void>
    confirmDialog?: ConfirmDialogParams, 
    submit: (data: any) => Promise<any> 
}