const API_BASE_URL = import.meta.env.VITE_BASE_URL;
export const API_PATH = `https://${API_BASE_URL}/api/v1/`;

export async function getTodoLists(token) {
    const path = API_PATH + 'todolists';

    const response = await fetch(path, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    return response;
}

export async function getTodoListById(id) {
    const path = API_PATH + 'todolists/' + id;

    return await fetch(path, {
        method: 'GET'
    });
}

export async function getItemsByListId(id) {
    const path = API_PATH + 'todolists/' + id + '/items';

    return await fetch(path, {
        method: 'GET'
    });
}

export async function createTodoList(todoListData, token) {
    const path = API_PATH + 'todolists';

    return await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(todoListData)
    });
}

export async function createTodoItem(listId, todoItemData, token) {
    const path = API_PATH + 'todolists/' + listId + '/items';

    return await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(todoItemData)
    });
}

export async function updateTodoItem(itemId, todoItemUpdates) {
    const path = API_PATH + 'todolists/items/' + itemId;

    return await fetch(path, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(todoItemUpdates)
    });
}

export async function uploadImage(todoItemId, file) {
    const path = API_PATH + 'images/upload/' + todoItemId;

    const formData = new FormData();
    formData.append('file', file);

    return await fetch(path, {
        method: 'POST',
        body: formData
    });
}

export async function getImage(fileName) {
    const path = API_PATH + 'images/' + fileName;

    return await fetch(path, {
        method: 'GET'
    });
}


export async function register(userData) {
    const path = API_PATH + 'auth/register';

    return await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
    });
}

export async function confirmEmail(confirmationData){
    const path = API_PATH + 'auth/confirm';

    return await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(confirmationData)
    });
};

export async function login(credentials) {
    const path = API_PATH + 'auth/login';

    return await fetch(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials)
    });
};



export async function exportCsvReport() {
    const token = localStorage.getItem('token');
    const path = API_PATH + 'todolists/export';

    const response = await fetch(path, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error('Export failed');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'todo_report.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    return response;
}