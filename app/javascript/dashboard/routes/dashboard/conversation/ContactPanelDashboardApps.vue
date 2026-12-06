<script setup>
import { computed } from 'vue';
import { useMapGetter } from 'dashboard/composables/store';
import { useUISettings } from 'dashboard/composables/useUISettings';
import AccordionItem from 'dashboard/components/Accordion/AccordionItem.vue';
import DashboardAppFrame from 'dashboard/components/widgets/DashboardApp/Frame.vue';

defineProps({
  currentChat: {
    type: Object,
    required: true,
  },
});

// Frame ids are built from `position`. The conversation tabs use 0..n, so the
// contact panel frames start far from them to keep every id unique on the page.
const CONTACT_PANEL_POSITION_OFFSET = 1000;

const dashboardApps = useMapGetter('dashboardApps/getAppsOnContactPanel');
const apps = computed(() => dashboardApps.value);

const { isContactSidebarItemOpen, toggleSidebarUIState } = useUISettings();

// UI settings start empty, and an app placed here is meant to be seen: the stored
// flag records that the agent collapsed it, so a new app opens expanded.
const collapsedKey = app => `is_dashboard_app_${app.id}_collapsed`;
const isOpen = app => !isContactSidebarItemOpen(collapsedKey(app));
</script>

<template>
  <div class="flex flex-col gap-3 px-2" :class="{ 'pb-3': apps.length }">
    <AccordionItem
      v-for="app in apps"
      :key="app.id"
      :title="app.title"
      :is-open="isOpen(app)"
      compact
      @toggle="toggleSidebarUIState(collapsedKey(app))"
    >
      <div class="h-[40rem] overflow-hidden rounded-b-lg">
        <DashboardAppFrame
          :key="`${currentChat.id}-${app.id}`"
          is-visible
          :config="app.content"
          :position="CONTACT_PANEL_POSITION_OFFSET + app.id"
          :current-chat="currentChat"
        />
      </div>
    </AccordionItem>
  </div>
</template>
