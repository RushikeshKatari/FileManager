const key = 'katari.filemanager.offline.v1'
export function browserStore(storage) {
  return {
    read() { return storage.getItem(key) || '' },
    save(data, expected) {
      const current = this.read()
      if ((current ? JSON.parse(current).version : -1) !== expected) return false
      storage.setItem(key, data)
      return true
    }
  }
}
