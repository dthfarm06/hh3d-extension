// Các đường dẫn mặc định
const DEFAULT_PATHS = [
    'diem-danh',
    'danh-sach-thanh-vien-tong-mon',
    'van-dap-tong-mon',
    'tien-duyen',
    'hoat-dong',
    'khoang-mach',
    'vong-quay-phuc-van',
    'luan-vo-duong',
    'do-thach-hh3d',
    'phuc-loi-duong',
    'thi-luyen-tong-mon-hh3d',
    'bi-canh-tong-mon',
    'hoang-vuc'
];

// Khởi tạo khi popup được load
document.addEventListener('DOMContentLoaded', async function() {
    await loadSavedData();
    setupEventListeners();
});

// Thiết lập các event listeners
function setupEventListeners() {
    document.getElementById('saveUrl').addEventListener('click', saveBaseUrl);
    document.getElementById('openAllTabs').addEventListener('click', openAllTabs);
    document.getElementById('addPath').addEventListener('click', addNewPath);
    document.getElementById('clearPaths').addEventListener('click', clearAllPaths);
    
    // Enter key cho input URL
    document.getElementById('baseUrl').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            saveBaseUrl();
        }
    });
    
    // Enter key cho input path
    document.getElementById('newPath').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addNewPath();
        }
    });
}

// Load dữ liệu đã lưu
async function loadSavedData() {
    try {
        const result = await chrome.storage.sync.get(['baseUrl', 'paths']);
        
        // Load base URL
        if (result.baseUrl) {
            document.getElementById('baseUrl').value = result.baseUrl;
            document.getElementById('currentUrl').textContent = result.baseUrl;
            document.getElementById('currentUrlDisplay').style.display = 'block';
        }
        
        // Load paths (sử dụng paths đã lưu hoặc default paths)
        const paths = result.paths || DEFAULT_PATHS;
        await savePaths(paths);
        displayPaths(paths);
        
    } catch (error) {
        showStatus('Lỗi khi load dữ liệu: ' + error.message, 'error');
    }
}

// Lưu base URL
async function saveBaseUrl() {
    const baseUrl = document.getElementById('baseUrl').value.trim();
    
    if (!baseUrl) {
        showStatus('Vui lòng nhập URL!', 'error');
        return;
    }
    
    // Validate URL
    try {
        new URL(baseUrl);
    } catch {
        showStatus('URL không hợp lệ!', 'error');
        return;
    }
    
    try {
        await chrome.storage.sync.set({ baseUrl: baseUrl });
        document.getElementById('currentUrl').textContent = baseUrl;
        document.getElementById('currentUrlDisplay').style.display = 'block';
        showStatus('Đã lưu URL thành công!', 'success');
    } catch (error) {
        showStatus('Lỗi khi lưu URL: ' + error.message, 'error');
    }
}

// Thêm đường dẫn mới
async function addNewPath() {
    const newPath = document.getElementById('newPath').value.trim();
    
    if (!newPath) {
        showStatus('Vui lòng nhập đường dẫn!', 'error');
        return;
    }
    
    try {
        const result = await chrome.storage.sync.get(['paths']);
        const currentPaths = result.paths || [];
        
        if (currentPaths.includes(newPath)) {
            showStatus('Đường dẫn này đã tồn tại!', 'error');
            return;
        }
        
        const updatedPaths = [...currentPaths, newPath];
        await savePaths(updatedPaths);
        displayPaths(updatedPaths);
        
        document.getElementById('newPath').value = '';
        showStatus('Đã thêm đường dẫn thành công!', 'success');
        
    } catch (error) {
        showStatus('Lỗi khi thêm đường dẫn: ' + error.message, 'error');
    }
}

// Lưu danh sách paths
async function savePaths(paths) {
    await chrome.storage.sync.set({ paths: paths });
}

// Hiển thị danh sách paths
function displayPaths(paths) {
    const pathsList = document.getElementById('pathsList');
    pathsList.innerHTML = '';
    
    paths.forEach((path, index) => {
        const pathItem = document.createElement('div');
        pathItem.className = 'path-item';
        
        const pathText = document.createElement('span');
        pathText.className = 'path-text';
        pathText.textContent = `/${path}`;
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn-remove';
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => removePath(index));
        
        pathItem.appendChild(pathText);
        pathItem.appendChild(removeBtn);
        pathsList.appendChild(pathItem);
    });
}

// Xóa một đường dẫn
async function removePath(index) {
    try {
        const result = await chrome.storage.sync.get(['paths']);
        const currentPaths = result.paths || [];
        
        currentPaths.splice(index, 1);
        await savePaths(currentPaths);
        displayPaths(currentPaths);
        
        showStatus('Đã xóa đường dẫn!', 'success');
        
    } catch (error) {
        showStatus('Lỗi khi xóa đường dẫn: ' + error.message, 'error');
    }
}

// Xóa tất cả đường dẫn
async function clearAllPaths() {
    if (!confirm('Bạn có chắc muốn xóa tất cả đường dẫn?')) {
        return;
    }
    
    try {
        await savePaths([]);
        displayPaths([]);
        showStatus('Đã xóa tất cả đường dẫn!', 'success');
    } catch (error) {
        showStatus('Lỗi khi xóa đường dẫn: ' + error.message, 'error');
    }
}

// Mở tất cả tabs
async function openAllTabs() {
    try {
        const result = await chrome.storage.sync.get(['baseUrl', 'paths']);
        
        if (!result.baseUrl) {
            showStatus('Vui lòng nhập và lưu URL gốc trước!', 'error');
            return;
        }
        
        const paths = result.paths || [];
        if (paths.length === 0) {
            showStatus('Không có đường dẫn nào để mở!', 'error');
            return;
        }
        
        // Tạo danh sách URLs
        const urls = paths.map(path => {
            let baseUrl = result.baseUrl;
            // Đảm bảo baseUrl không kết thúc bằng '/'
            if (baseUrl.endsWith('/')) {
                baseUrl = baseUrl.slice(0, -1);
            }
            return `${baseUrl}/${path}`;
        });
        
        // Mở tất cả tabs với delay 1 giây giữa mỗi tab
        let openedCount = 0;
        showStatus(`Đang mở ${urls.length} tabs...`, 'info');
        
        for (let i = 0; i < urls.length; i++) {
            const url = urls[i];
            try {
                await chrome.tabs.create({ url: url, active: false });
                openedCount++;
                showStatus(`Đã mở ${openedCount}/${urls.length} tabs...`, 'info');
                
                // Delay 1 giây trước khi mở tab tiếp theo (trừ tab cuối cùng)
                if (i < urls.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            } catch (error) {
                console.error('Lỗi khi mở tab:', url, error);
            }
        }
        
        showStatus(`Đã mở ${openedCount}/${urls.length} tabs thành công!`, 'success');
        
        // Đóng popup sau 2 giây
        setTimeout(() => {
            window.close();
        }, 2000);
        
    } catch (error) {
        showStatus('Lỗi khi mở tabs: ' + error.message, 'error');
    }
}

// Hiển thị thông báo trạng thái
function showStatus(message, type = 'info') {
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    
    // Tự động ẩn sau 3 giây
    setTimeout(() => {
        statusDiv.textContent = '';
        statusDiv.className = 'status';
    }, 3000);
}