<template>
    <list-app
        ref="listAppRef"
        :config="configList"
        @openCreateDialog="createDialogRef?.open()"
        @row-click="$router.push({ name: 'clients-detail', params: { uid: $event.data.uid } })"
    />
    <create-dialog-app ref="createDialogRef" @submitted="listAppRef?.dataGridRef?.instance?.refresh()" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import formatter from '@/services/formatter';
import ClientApi from '@/modules/clients/api';
import CreateDialogApp from '@/modules/clients/components/dialogs/create.vue';
import ListApp, { type ConfigListType } from '@/layouts/shared/list';

const { t } = useI18n();

const listAppRef = ref<InstanceType<typeof ListApp>>();
const createDialogRef = ref<InstanceType<typeof CreateDialogApp>>();

const configList = ref<ConfigListType>({
    dataGridConfig: {
        dataSource: {
            key: 'uid',
            api: ClientApi.getAll
        },
        columns: [
            { dataField: 'name', caption: t('name') },
            { dataField: 'contact', caption: t('contact') },
            { dataField: 'address', caption: t('address') },
            { dataField: 'total_projects', caption: t('totalProjects'), allowFiltering: false },
            { dataField: 'created_at', caption: t('createdAt'), ...formatter.devextreme.datetime, sortOrder: 'desc' }
        ]
    }
});
</script>