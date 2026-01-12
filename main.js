const { app, BrowserWindow } = require('electron')

function createWindow () {
  // สร้างหน้าต่างโปรแกรม
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    autoHideMenuBar: true,
    backgroundColor: '#76CBF8', // <-- เพิ่มบรรทัดนี้ (ใส่รหัสสีฟ้าเดียวกับใน css ของคุณ)
    webPreferences: {
      nodeIntegration: true
    }
  })

  // สั่งให้โหลดหน้าแรก (index.html)
  win.loadFile('index.html')
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})