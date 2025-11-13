// Global JavaScript for Health Diet System
$(function() {
    // List of pages that don't require authentication
    const publicPages = ['login.html', 'register.html'];
    
    // Check if current page requires auth
    const currentPath = window.location.pathname;
    const currentPage = currentPath.substring(currentPath.lastIndexOf('/') + 1);
    
    if (!publicPages.includes(currentPage)) {
        // Ensure user is authenticated for non-public pages
        window.auth.ensureAuthenticated();
    }

    // Update navigation based on auth state
    function updateNav() {
        const user = window.auth.getCurrentUser();
        const $nav = $('.navbar-nav');
        
        if (user) {
            // Show user email in profile
            $('.profile-link').attr('title', user.email);
        } else {
            // Remove logout button if exists (cleanup, in case left from previous session)
            $('.logout-link').parent().remove();
        }
    }

    // No global logout link handler needed; logout only in profile page

    // Initial nav update
    updateNav();
});
