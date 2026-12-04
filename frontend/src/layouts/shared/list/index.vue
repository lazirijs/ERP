<template>
    <container-app type="fixed">
        <div class="flex justify-between items-center gap-3 sm:gap-app">
            <div class="w-full sm:w-auto flex items-center gap-2">
                <el-input v-model="search" @input="onSearchChange" dir="auto" :placeholder="$t('search')" class="md:w-75!">
                    <template #prefix>
                        <el-icon>
                            <el-icon-search />
                        </el-icon>
                    </template>
                </el-input>
                <el-button @click="dataGridRef?.instance?.refresh()" class="w-8">
                    <el-icon>
                        <el-icon-refresh />
                    </el-icon>
                </el-button>
                <el-button @click="toggleFilterRowVisibility()" :type="isFilterRowVisible ? 'primary' : 'default'" class="w-8 m-0!">
                    <el-icon>
                        <el-icon-filter />
                    </el-icon>
                </el-button>
            </div>
            <el-button :disabled="!$hasPermission('clients.create')" @click="emit('openCreateDialog')" class="w-8 sm:w-auto m-0!" type="success">
                <span class="hidden sm:block">{{ $t('create') }}</span>
                <el-icon class="sm:ml-2">
                    <el-icon-plus />
                </el-icon>
            </el-button>
        </div>
        <div class="flex-1 min-h-0 min-w-0">
            <data-grid-app
                ref="dataGridRef"
                :config="props.config.dataGridConfig"
                v-bind="$attrs"
            />
        </div>
    </container-app>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { DataGridAppRef } from '@/components/devextreme/datagrid/type';
import type { ConfigListType } from './type';

const props = defineProps<{
    config: ConfigListType
}>();

const emit = defineEmits<{
    openCreateDialog: []
}>();

const dataGridRef = ref<DataGridAppRef>();

const search = ref('');

const onSearchChange = (value: string) => {
    value = value.trim();
    setTimeout(() => value === search.value && dataGridRef.value?.instance?.searchByText(value), 500);
};

const isFilterRowVisible = ref<boolean>(false);

const toggleFilterRowVisibility = () => {
    dataGridRef.value?.instance?.option('filterRow.visible', !dataGridRef.value?.instance?.option('filterRow.visible'));
    isFilterRowVisible.value = !isFilterRowVisible.value;
};

defineExpose({
  dataGridRef: dataGridRef
});
</script>