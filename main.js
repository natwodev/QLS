document.addEventListener("DOMContentLoaded", function () {
    // Đảm bảo lấy danh mục trước, sau đó mới lấy sách và người dùng
    fetchCategories().then(() => {
        fetchBooks();
        fetchUsers();
        populateCategoryDropdown();
    });

    document.getElementById("btnAddBook").addEventListener("click", addBook);
    document.getElementById("btnAddUser").addEventListener("click", addUser);
    document.getElementById("btnAddCategory").addEventListener("click", addCategory);
});

// Đổi port/base URL nếu backend của bạn chạy ở máy khác
const API_BASE = "http://localhost:8080/api";

// Lưu danh sách danh mục để sử dụng
let categories = [];

/* ---------------- SÁCH (PRODUCTS) ---------------- */

function fetchBooks() {
    return fetch(`${API_BASE}/products`)
        .then(response => response.json())
        .then(data => {
            console.log("Dữ liệu sách từ API:", data); // Debug dữ liệu sách
            displayBooks(data);
        })
        .catch(error => console.error("Lỗi khi lấy sách:", error));
}

function displayBooks(books) {
    const bookList = document.getElementById("bookList");
    bookList.innerHTML = "";
    books.forEach(book => {
        // Tìm tên danh mục dựa trên categoryId
        const category = categories.find(cat => cat.id === book.categoryId);
        const categoryName = category ? category.name : "Không có danh mục";
        console.log(`Sách ID: ${book.id}, CategoryId: ${book.categoryId}, Tên danh mục: ${categoryName}`); // Debug
        
        bookList.innerHTML += `
            <tr>
                <td>${book.id}</td>
                <td>${book.name}</td>
                <td>${book.price}</td>
                <td>${book.description}</td>
                <td>${categoryName}</td>
                <td>
                    <button class="btn btn-warning" onclick="editBook(${book.id}, '${book.name}', ${book.price}, '${book.description}', ${book.categoryId || ''})">Sửa</button>
                    <button class="btn btn-danger" onclick="deleteBook(${book.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

function addBook() {
    const bookId = document.getElementById("bookId").value;
    const name = document.getElementById("bookName").value;
    const price = document.getElementById("bookPrice").value;
    const description = document.getElementById("bookDescription").value;
    const categoryId = document.getElementById("bookCategory").value;

    if (!name || !price) {
        console.error("Tên sách và giá là bắt buộc!");
        return;
    }

    const bookData = {
        name: name,
        price: parseFloat(price),
        description: description,
        categoryId: categoryId ? parseInt(categoryId) : undefined, // Gửi categoryId
        promotion: false,
        promotionQuantity: 0
    };

    console.log("Dữ liệu gửi lên API:", bookData); // Debug dữ liệu gửi lên

    const url = bookId ? `${API_BASE}/products/${bookId}` : `${API_BASE}/products`;
    const method = bookId ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookData)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`Lỗi khi ${method === "PUT" ? "cập nhật" : "thêm"} sách: ${response.status} - ${text || "Không có chi tiết lỗi"}`);
            });
        }
        return response.text().then(text => {
            return text ? JSON.parse(text) : {};
        });
    })
    .then(() => {
        resetBookForm();
        fetchBooks();
    })
    .catch(error => console.error("Lỗi khi thêm/cập nhật sách:", error.message));
}

function deleteBook(id) {
    fetch(`${API_BASE}/products/${id}`, { method: "DELETE" })
        .then(response => {
            if (!response.ok) throw new Error("Lỗi khi xóa sách");
            fetchBooks();
        })
        .catch(error => console.error("Lỗi khi xóa sách:", error));
}

function editBook(id, name, price, description, categoryId) {
    document.getElementById("bookId").value = id;
    document.getElementById("bookName").value = name;
    document.getElementById("bookPrice").value = price;
    document.getElementById("bookDescription").value = description;
    document.getElementById("bookCategory").value = categoryId || "";
}

function resetBookForm() {
    document.getElementById("bookId").value = "";
    document.getElementById("bookName").value = "";
    document.getElementById("bookPrice").value = "";
    document.getElementById("bookDescription").value = "";
    document.getElementById("bookCategory").value = "";
}

// Điền danh sách danh mục vào dropdown
function populateCategoryDropdown() {
    const dropdown = document.getElementById("bookCategory");
    dropdown.innerHTML = '<option value="">Chọn danh mục</option>';
    categories.forEach(category => {
        dropdown.innerHTML += `<option value="${category.id}">${category.name}</option>`;
    });
}

/* ---------------- NGƯỜI DÙNG (USERS) ---------------- */

function fetchUsers() {
    return fetch(`${API_BASE}/users`)
        .then(response => response.json())
        .then(data => displayUsers(data))
        .catch(error => console.error("Lỗi khi lấy người dùng:", error));
}

function displayUsers(users) {
    const userList = document.getElementById("userList");
    userList.innerHTML = "";
    users.forEach(user => {
        userList.innerHTML += `
            <tr>
                <td>${user.id}</td>
                <td>${user.username}</td>
                <td>${user.fullName}</td>
                <td>${user.email}</td>
                <td>${user.enabled}</td>
            </tr>`;
    });
}

function addUser() {
    const userId = document.getElementById("userId").value;
    const username = document.getElementById("userName").value;
    const fullName = document.getElementById("userRole").value;
    const email = document.getElementById("userEmail").value;
    const password = document.getElementById("userPassword").value;

    // Theo API bạn đã làm: user cần username/fullName/email/password
    if (!username || !fullName || !email || !password) {
        console.error("Username, Full name, Email và Mật khẩu là bắt buộc!");
        return;
    }

    // QLS chỉ hỗ trợ GET/POST cho user (không có PUT/DELETE ở backend của bạn)
    const userData = {
        username: username,
        password: password,
        fullName: fullName,
        email: email
    };

    const url = `${API_BASE}/users`;
    const method = "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`Lỗi khi ${method === "PUT" ? "cập nhật" : "thêm"} người dùng: ${response.status} - ${text || "Không có chi tiết lỗi"}`);
            });
        }
        return response.text().then(text => {
            return text ? JSON.parse(text) : {};
        });
    })
    .then(() => {
        resetUserForm();
        fetchUsers();
    })
    .catch(error => console.error("Lỗi khi thêm/cập nhật người dùng:", error.message));
}

function deleteUser(id) {
    fetch(`${API_BASE}/users/${id}`, { method: "DELETE" })
        .then(response => {
            if (!response.ok) throw new Error("Lỗi khi xóa người dùng");
            fetchUsers();
        })
        .catch(error => console.error("Lỗi khi xóa người dùng:", error));
}

function editUser(id, name, email, role, dateOfBirth, address, phoneNumber) {
    document.getElementById("userId").value = id;
    document.getElementById("userName").value = name;
    document.getElementById("userEmail").value = email;
    document.getElementById("userPassword").value = ""; // Để trống password khi chỉnh sửa
    document.getElementById("userRole").value = role;
    document.getElementById("userDateOfBirth").value = dateOfBirth ? new Date(dateOfBirth).toISOString().split("T")[0] : "";
    document.getElementById("userAddress").value = address || "";
    document.getElementById("userPhoneNumber").value = phoneNumber || "";
}

function resetUserForm() {
    document.getElementById("userId").value = "";
    document.getElementById("userName").value = "";
    document.getElementById("userEmail").value = "";
    document.getElementById("userPassword").value = "";
    document.getElementById("userRole").value = "";
}

/* ---------------- DANH MỤC (CATEGORIES) ---------------- */

function fetchCategories() {
    return fetch(`${API_BASE}/categories`)
        .then(response => response.json())
        .then(data => {
            categories = data; // Cập nhật danh sách danh mục
            console.log("Danh sách danh mục:", categories); // Debug danh mục
            displayCategories(data);
            populateCategoryDropdown(); // Cập nhật dropdown khi danh mục thay đổi
        })
        .catch(error => console.error("Lỗi khi lấy danh mục:", error));
}

function displayCategories(categories) {
    const categoryList = document.getElementById("categoryList");
    categoryList.innerHTML = "";
    categories.forEach(category => {
        categoryList.innerHTML += `
            <tr>
                <td>${category.id}</td>
                <td>${category.name}</td>
                <td>${category.iconUrl || ""}</td>
                <td>
                    <button class="btn btn-warning" onclick="editCategory(${category.id}, '${category.name}', '${category.iconUrl || ''}')">Sửa</button>
                    <button class="btn btn-danger" onclick="deleteCategory(${category.id})">Xóa</button>
                </td>
            </tr>`;
    });
}

function addCategory() {
    const categoryId = document.getElementById("categoryId").value;
    const name = document.getElementById("categoryName").value;
    const iconUrl = document.getElementById("categoryDescription").value;

    if (!name) {
        console.error("Tên danh mục là bắt buộc!");
        return;
    }

    const categoryData = {
        name: name,
        iconUrl: iconUrl || null,
        parentId: null
    };

    const url = categoryId ? `${API_BASE}/categories/${categoryId}` : `${API_BASE}/categories`;
    const method = categoryId ? "PUT" : "POST";

    fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`Lỗi khi ${method === "PUT" ? "cập nhật" : "thêm"} danh mục: ${response.status} - ${text || "Không có chi tiết lỗi"}`);
            });
        }
        return response.text().then(text => {
            return text ? JSON.parse(text) : {};
        });
    })
    .then(() => {
        resetCategoryForm();
        fetchCategories();
    })
    .catch(error => console.error("Lỗi khi thêm/cập nhật danh mục:", error.message));
}

function deleteCategory(id) {
    fetch(`${API_BASE}/categories/${id}`, { method: "DELETE" })
        .then(response => {
            if (!response.ok) throw new Error("Lỗi khi xóa danh mục");
            fetchCategories();
        })
        .catch(error => console.error("Lỗi khi xóa danh mục:", error));
}

function editCategory(id, name, iconUrl) {
    document.getElementById("categoryId").value = id;
    document.getElementById("categoryName").value = name;
    document.getElementById("categoryDescription").value = iconUrl;
}

function resetCategoryForm() {
    document.getElementById("categoryId").value = "";
    document.getElementById("categoryName").value = "";
    document.getElementById("categoryDescription").value = "";
}