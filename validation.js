document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('pointForm');
    const yInput = document.getElementById('y-input');
    const rInput = document.getElementById('r-input');
    const submitBtn = document.getElementById('submit-btn');
    
    let isYValid = false;
    let isRValid = false;
    let resultsHistory = [];
    
    if (!form || !yInput || !rInput || !submitBtn) {
        console.error('Не найдены элементы формы:', {
            form: !!form,
            yInput: !!yInput,
            rInput: !!rInput,
            submitBtn: !!submitBtn
        });
        return;
    }

    initValidation();

    function initValidation() {
        const clearHistoryBtn = document.getElementById('clear-history-btn');
        if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', clearHistory);
        }

        loadHistoryFromStorage();
    
        yInput.addEventListener('input', function() {
            validateAndFilterY(this);
            updateSubmitButton();
        });
        
        rInput.addEventListener('input', function() {
            validateAndFilterR(this);
            updateSubmitButton();
        });

        const xRadios = form.querySelectorAll('input[name="x"]');
        xRadios.forEach(radio => {
            radio.addEventListener('change', function() {
                updateSubmitButton();
            });
        });
        
        yInput.addEventListener('keypress', function(e) {
            blockInvalidChars(e, this);
        });
        
        rInput.addEventListener('keypress', function(e) {
            blockInvalidChars(e, this);
        });

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateForm()) {
                sendDataToServer();
            } else {
                showNotification('Пожалуйста, исправьте ошибки в форме', 'error');
            }
        });

    }

    function loadHistoryFromStorage(){
        try{
            const savedHistory = localStorage.getItem('areaCheckHistory')
            if (savedHistory) {
                resultsHistory = JSON.parse(savedHistory)
                console.log('Загружена история из localStorage:', resultsHistory.length, 'записей')
                updateResultsTable({results:resultsHistory})
            }
        }
        catch(e){
            console.log('Не удалось загрузить историю:',e)
        }
    }

    function saveHistoryToStorage(){
        try{  
            localStorage.setItem('areaCheckHistory', JSON.stringify(resultsHistory));
            console.log('История сохранена в localStorage:', resultsHistory.length,'записей')
        }
        catch(e){
            console.log('Не удалось сохранить историю:',e)
        }
    }

    function addToHistory(result){
        resultsHistory.unshift(result);

        if (resultsHistory.length > 25){
            resultsHistory = resultsHistory.slice(0,25);
            console.log('Таблица ограничена до 25 записей')
        }
        saveHistoryToStorage();


        updateResultsTable({results:resultsHistory})
    }

    function clearHistory() {
        resultsHistory = [];
        localStorage.removeItem('areaCheckHistory');
        updateResultsTable({ results: [] });
        showNotification('История очищена', 'info');
    }

    function blockInvalidChars(e, input) {
        const char = e.key;
        
        // Разрешаем: цифры, точка, запятая, минус, Backspace, Delete, стрелки
        if (/[0-9.,-]/.test(char) || 
            e.key === 'Backspace' || 
            e.key === 'Delete' ||
            e.key === 'ArrowLeft' || 
            e.key === 'ArrowRight' ||
            e.key === 'Tab') {
            return true;
        }
        
        e.preventDefault();
        showNotification('Можно вводить только цифры, точку, запятую и минус', 'error', 2000);
        return false;
    }

    function validateAndFilterY(input) {
        let value = input.value.trim();
        
        value = value.replace(/[^\d.,-]/g, '');
        
        value = value.replace(',', '.');
        
        if (value.includes('-')) {
            const parts = value.split('-');
            value = '-' + parts.slice(1).join('');
        }
        

        const dotCount = (value.match(/\./g) || []).length;
        if (dotCount > 1) {
            value = value.replace(/\./g, '');
            value = value.slice(0, value.length - 1) + '.';
        }
        
        input.value = value;
        
        const number = parseFloat(value);
        
        if (value === '' || isNaN(number)) {
            setError(input, 'Введите числовое значение');
            input.classList.add('out-of-range');
            isYValid = false;
            return false;
        }
        
        if (number < -3 || number > 3) {
            setError(input, 'Y должен быть в диапазоне от -3 до 3');
            input.classList.add('out-of-range');
            isYValid = false;
            return false;
        }
        
        clearError(input);
        input.classList.remove('out-of-range');
        isYValid = true;
        return true;
    }

    function validateAndFilterR(input) {
        let value = input.value.trim();
        value = value.replace(/[^\d.,]/g, '');
        
        value = value.replace(',', '.');
        
        const dotCount = (value.match(/\./g) || []).length;
        if (dotCount > 1) {
            value = value.replace(/\./g, '');
            value = value.slice(0, value.length - 1) + '.';
        }
        
        input.value = value;
        const number = parseFloat(value);
        
        if (value === '' || isNaN(number)) {
            setError(input, 'Введите числовое значение');
            input.classList.add('out-of-range');
            isRValid = false;
            return false;
        }
        
        if (number < 2 || number > 5) {
            setError(input, 'R должен быть в диапазоне от 2 до 5');
            input.classList.add('out-of-range');
            isRValid = false;
            return false;
        }
        
        clearError(input);
        input.classList.remove('out-of-range');
        isRValid = true;
        return true;
    }

    async function sendDataToServer() {
        const xValue = getSelectedXValue();
        const yValue = yInput.value.trim();
        const rValue = rInput.value.trim();
        
        if (!xValue) {
            showNotification('Выберите значение X', 'error');
            return;
        }

        showNotification('Отправка данных на сервер...', 'info');
        
        try {
            const formData = new URLSearchParams();
            formData.append('x', xValue);
            formData.append('y', yValue);
            formData.append('r', rValue);            
            const response = await fetch('fcgi-bin/Veb_lab1', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            handleServerResponse(result);
            
        } catch (error) {
            console.error(' Ошибка при отправке данных:', error);
            showNotification('Ошибка соединения с сервером', 'error');
        }
    }
    function handleServerResponse(data) {        
        const adaptedData = adaptServerResponse(data);        
        if (adaptedData.success) {
            updateServerInfo(adaptedData);
            
            if (adaptedData.results && adaptedData.results.length > 0) {
                const newResult = adaptedData.results[0];
                addToHistory(newResult);
                const message = newResult.hit ? 
                    ` Точка (${newResult.x}, ${newResult.y}) попала в область!` :
                    ` Точка (${newResult.x}, ${newResult.y}) не попала в область.`;
                showNotification(message, newResult.hit ? 'success' : 'info');
            }
        } else {
            const errorMsg = adaptedData.error || 'Неизвестная ошибка';
            console.error(' Ошибка от сервера:', errorMsg);
            showNotification('Ошибка сервера: ' + errorMsg, 'error');
        }
    }

     function adaptServerResponse(data) {
        if (data.success && data.x !== undefined && data.y !== undefined && data.r !== undefined) {
            return {
                success: true,
                currentTime: data.timestamp || new Date().toISOString(),
                executionTime: data.executionTime || 0,
                results: [{
                    x: data.x,
                    y: data.y,
                    r: data.r,
                    hit: data.result,
                    timestamp: data.timestamp
                }]
            };
        }
        
        if (!data.success) {
            return {
                success: false,
                error: data.error || 'Неизвестная ошибка'
            };
        }
        
        return data;
    }
    function updateServerInfo(data) {
        const serverTime = document.getElementById('server-time');
        const executionTime = document.getElementById('execution-time');
        
        if (serverTime && data.currentTime) {
            serverTime.textContent = data.currentTime;
        }
        if (executionTime && data.executionTime !== undefined) {
            executionTime.textContent = data.executionTime + ' мс';
        }
    }

     function updateResultsTable(data) {
        const resultsBody = document.getElementById('results-body');
        const noDataRow = document.getElementById('no-data-row');
        
        if (!resultsBody) {
            console.error('Element with id "results-body" not found');
            return;
        }

        const resultsToShow = data.results || resultsHistory;
        
        if (resultsToShow && resultsToShow.length > 0) {
            if (noDataRow) noDataRow.style.display = 'none';
            
            resultsBody.innerHTML = data.results.map((result, index) => {

                const isValidX = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].some(val => Math.abs(val - result.x) < 1e-6);
                const isValidY = result.y >= -3 && result.y <= 3;
                const isValidR = result.r >= 2 && result.r <= 5;
                const isValidData = isValidX && isValidY && isValidR;
                
                return `
                <tr style="${index === 0 ? 'animation: fadeIn 0.5s ease;' : ''}">
                    <td class="${isValidX ? '' : 'invalid'}">${result.x}</td>
                    <td class="${isValidY ? '' : 'invalid'}">${result.y}</td>
                    <td class="${isValidR ? '' : 'invalid'}">${result.r}</td>
                    <td class="${result.hit && isValidData ? 'hit' : 'miss'}">
                        ${result.hit && isValidData ? '✓ Попадание' : '✗ Промах'}
                    </td>
                    <td>${result.timestamp}</td>
                </tr>
            `}).join('');
        } else {

            if (noDataRow) noDataRow.style.display = '';
            resultsBody.innerHTML = '';
        }
    }

    function getSelectedXValue() {
        const selectedRadio = form.querySelector('input[name="x"]:checked');
        return selectedRadio ? selectedRadio.value : null;
    }

     function validateForm() {
        const xValid = !!getSelectedXValue();
        const yValid = validateAndFilterY(yInput);
        const rValid = validateAndFilterR(rInput);
        
        return xValid && yValid && rValid;
    }

    function updateSubmitButton() {
        
        if (xSelected && yValid && rValid) {
            submitBtn.disabled = false;
            submitBtn.style.opacity = '1';
            submitBtn.style.cursor = 'pointer';
            submitBtn.title = 'Отправить данные на проверку';
        } else {
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.6';
            submitBtn.style.cursor = 'not-allowed';
            
            if (!xSelected) {
                submitBtn.title = 'Выберите значение X';
            } else if (!yValid) {
                submitBtn.title = 'Исправьте значение Y';
            } else if (!rValid) {
                submitBtn.title = 'Исправьте значение R';
            } else {
                submitBtn.title = 'Заполните все поля корректно';
            }
        }
    }

    function setError(input, message) {
        clearError(input);
        
        input.style.borderColor = '#e74c3c';
        input.style.backgroundColor = '#fdf2f2';
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            color: #e74c3c;
            font-size: 0.9em;
            margin-top: 5px;
            padding: 5px 10px;
            background-color: #fadbd8;
            border-radius: 4px;
            border: 1px solid #f5b7b1;
        `;
        errorDiv.textContent = message;
        
        input.parentNode.appendChild(errorDiv);
    }

    function clearError(input) {
        input.style.borderColor = '';
        input.style.backgroundColor = '';
        input.classList.remove('out-of-range');
        
        const errorDiv = input.parentNode.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

       function showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease;
            max-width: 300px;
        `;

        if (type === 'error') {
            notification.style.backgroundColor = '#e74c3c';
        } else if (type === 'info') {
            notification.style.backgroundColor = '#3498db';
        } else {
            notification.style.backgroundColor = '#27ae60';
        }

        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '1';
        }, 10);

        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }

});