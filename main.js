document.addEventListener('DOMContentLoaded', () => {
    const passwordInput = document.querySelector('#id_password');
    const submitButton = document.querySelector('.auth-form button[type="submit"]');

    if (passwordInput && submitButton) {
        submitButton.addEventListener('click', () => {
            submitButton.disabled = passwordInput.value.trim().length === 0;
        });
    }
});