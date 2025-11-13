// Global dialog utility for Health Diet System
(function(window) {
    // Create modal HTML if it doesn't exist
    if (!document.getElementById('globalDialog')) {
        const modalHtml = `
            <div class="modal fade" id="globalDialog" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title"></h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body"></div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-primary confirm-btn" style="display:none;">Confirm</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    let currentModal = null;

    // Initialize Bootstrap modal
    function initModal() {
        if (!currentModal) {
            currentModal = new bootstrap.Modal(document.getElementById('globalDialog'));
        }
        return currentModal;
    }

    // Dialog types and their configurations
    const dialogTypes = {
        error: {
            title: 'Error',
            headerClass: 'bg-danger text-white',
            icon: '⚠️'
        },
        success: {
            title: 'Success',
            headerClass: 'bg-success text-white',
            icon: '✓'
        },
        warning: {
            title: 'Warning',
            headerClass: 'bg-warning',
            icon: '⚠️'
        },
        info: {
            title: 'Information',
            headerClass: 'bg-info text-white',
            icon: 'ℹ️'
        }
    };

    // Show dialog with type
    function showDialog(message, type = 'info', title = null) {
        const modal = initModal();
        const modalEl = document.getElementById('globalDialog');
        const config = dialogTypes[type] || dialogTypes.info;

        // Set title
        const titleEl = modalEl.querySelector('.modal-title');
        titleEl.textContent = config.icon + ' ' + (title || config.title);

        // Set message
        modalEl.querySelector('.modal-body').textContent = message;

        // Set header style
        const header = modalEl.querySelector('.modal-header');
        header.className = 'modal-header ' + config.headerClass;

        // Hide confirm button for simple messages
        modalEl.querySelector('.confirm-btn').style.display = 'none';

        modal.show();
        return modal;
    }

    // Confirm dialog with callback
    function confirmDialog(message, onConfirm, title = 'Confirm') {
        const modal = initModal();
        const modalEl = document.getElementById('globalDialog');
        
        modalEl.querySelector('.modal-title').textContent = '❓ ' + title;
        modalEl.querySelector('.modal-body').textContent = message;
        
        const confirmBtn = modalEl.querySelector('.confirm-btn');
        confirmBtn.style.display = 'block';
        confirmBtn.onclick = () => {
            modal.hide();
            onConfirm();
        };

        modal.show();
        return modal;
    }

    // Expose API
    window.dialog = {
        show: showDialog,
        confirm: confirmDialog,
        error: (msg, title) => showDialog(msg, 'error', title),
        success: (msg, title) => showDialog(msg, 'success', title),
        warning: (msg, title) => showDialog(msg, 'warning', title),
        info: (msg, title) => showDialog(msg, 'info', title)
    };
})(window);