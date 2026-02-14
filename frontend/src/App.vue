<script setup lang="ts">
import { ref, onMounted } from 'vue';
import TreeItem from './components/TreeItem.vue';
import { Folder as FolderIcon, FileText, HardDrive, ChevronRight } from 'lucide-vue-next';
import { Plus, Upload } from 'lucide-vue-next';
import { Trash2, Edit2 } from 'lucide-vue-next';

const folders = ref([]);
const currentContent = ref([]);
const selectedFolder = ref<any>(null);
const expandedIds = ref<Set<string>>(new Set());
const fetchTree = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/v1/folders');
    folders.value = await res.json();
  } catch (err) {
    console.error("Gagal load folder tree:", err);
  }
};

const handleSelect = async (node: any) => {
  selectedFolder.value = node;

  if (node.parentId) {
    expandedIds.value.add(node.parentId);
  }
  expandedIds.value.add(node.id);

  try {
    const res = await fetch(`http://localhost:3000/api/v1/folders/${node.id}/children`);
    currentContent.value = await res.json();
  } catch (err) {
    console.error(err);
  }
};

const createFolder = async () => {
  const name = prompt("Nama folder baru:");
  if (!name) return;

  await fetch('http://localhost:3000/api/v1/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      type: 'FOLDER',
      parentId: selectedFolder.value?.id || null
    })
  });

  // Refresh data
  if (selectedFolder.value) {
    handleSelect(selectedFolder.value);
  } else {
    fetchTree(); // Jika di root, refresh tree
  }
};

const triggerUpload = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.onchange = async (e: any) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('parentId', selectedFolder.value?.id || "");

    await fetch('http://localhost:3000/api/v1/upload', {
      method: 'POST',
      body: formData
    });

    if (selectedFolder.value) handleSelect(selectedFolder.value);
  };
  input.click();
};
const deleteItem = async (e: Event, item: any) => {
  e.stopPropagation(); 
  if (!confirm(`Yakin ingin menghapus ${item.name}?`)) return;

  await fetch(`http://localhost:3000/api/v1/entries/${item.id}`, {
    method: 'DELETE'
  });

  // Refresh data
  if (selectedFolder.value) handleSelect(selectedFolder.value);
  fetchTree();
};

// Fungsi Rename
const renameItem = async (e: Event, item: any) => {
  e.stopPropagation();
  const newName = prompt("Masukkan nama baru:", item.name);
  if (!newName || newName === item.name) return;

  await fetch(`http://localhost:3000/api/v1/entries/${item.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newName })
  });

  if (selectedFolder.value) handleSelect(selectedFolder.value);
  fetchTree();
};
onMounted(async () => {
  await fetchTree();
  const lastId = localStorage.getItem('last_selected_id');
  if (lastId) {
    const res = await fetch(`http://localhost:3000/api/v1/folders/${lastId}/children`);
    currentContent.value = await res.json();
  }
});
</script>

<template>
  <div class="flex h-screen w-full bg-white overflow-hidden text-gray-800">
    <aside class="w-72 border-r border-gray-200 bg-gray-50 flex flex-col">
      <div class="p-4 border-b border-gray-200 flex items-center gap-2 font-bold text-blue-600">
        <HardDrive :size="20" /> <span>Explorer</span>
      </div>
      <div class="flex-1 overflow-y-auto p-2">
        <TreeItem v-for="node in folders" :key="node.id" :node="node" :expanded-ids="expandedIds"
          @select="handleSelect" />
      </div>
    </aside>

    <main class="flex-1 flex flex-col min-w-0">
      <header class="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0">
        <div class="flex items-center text-sm">
          <a @click="selectedFolder = null; currentContent = []" class="hover:text-blue-600">This PC</a>
          <template v-if="selectedFolder">
            <ChevronRight :size="16" class="mx-1 text-gray-400" />
            <span class="font-semibold text-gray-900">{{ selectedFolder.name }}</span>
          </template>
        </div>

        <div class="flex gap-2">
          <button @click="createFolder"
            class="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
            <Plus :size="14" /> Folder
          </button>
          <button @click="triggerUpload"
            class="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
            <Upload :size="14" /> Upload
          </button>
        </div>
      </header>

      <div class="flex-1 p-6 overflow-y-auto">
        <div v-if="!selectedFolder" class="flex flex-col items-center justify-center h-full text-gray-400">
          <FolderIcon :size="64" class="mb-4 opacity-20" />
          <p>Pilih folder di sebelah kiri untuk melihat isi.</p>
        </div>

        <div v-else-if="currentContent.length === 0" class="text-center py-20 text-gray-400 italic">
          Empty
        </div>

        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div v-for="item in currentContent" :key="item.id" @click="item.type === 'FOLDER' ? handleSelect(item) : null"
            class="group relative flex flex-col items-center p-4 rounded-lg hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all cursor-pointer">
            <div class="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button @click="renameItem($event, item)"
                class="p-1 bg-white border rounded shadow-sm hover:text-blue-600">
                <Edit2 :size="12" />
              </button>
              <button @click="deleteItem($event, item)"
                class="p-1 bg-white border rounded shadow-sm hover:text-red-600">
                <Trash2 :size="12" />
              </button>
            </div>

            <div class="mb-2">
              <FolderIcon v-if="item.type === 'FOLDER'" :size="48" class="text-yellow-500 fill-yellow-400" />
              <FileText v-else :size="48" class="text-blue-400" />
            </div>
            <span class="text-xs text-center font-medium truncate w-full px-2">{{ item.name }}</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>