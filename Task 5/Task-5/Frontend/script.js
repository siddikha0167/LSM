const API_URL = "http://localhost:8080/api/books";

const bookForm = document.getElementById("bookForm");
const tableBody = document.getElementById("booksTableBody");
const messageBox = document.getElementById("message");

let currentBooks = [];
let currentFilter = "all";

// API REQUEST FUNCTION

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const text = await response.text();

    if (!response.ok) {
        throw new Error(text || `HTTP error ${response.status}`);
    }

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

// MESSAGE FUNCTION

function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = `message ${type}`;
}

function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "message";
}

// NORMALIZE RESPONSE

function normalizeBooks(data) {

    if (Array.isArray(data)) return data;

    if (data && Array.isArray(data.content)) {
        return data.content;
    }

    return data ? [data] : [];
}

// UPDATE DASHBOARD

function updateStatistics(books) {

    const total = books.length;

    const available = books.reduce(
        (sum, book) => sum + Number(book.availableCopies || 0), 0
    );

    const unavailable = books.filter(
        book => Number(book.availableCopies || 0) === 0
    ).length;

    document.getElementById("totalBooks").textContent = total;

    document.getElementById("availableCopiesCount").textContent =
        available;

    document.getElementById("unavailableBooks").textContent =
        unavailable;
}

// DISPLAY BOOKS

function renderBooks(data) {

    currentBooks = normalizeBooks(data);

    tableBody.innerHTML = "";

    updateStatistics(currentBooks);

    document.getElementById("resultCount").textContent =
        `${currentBooks.length} ${currentBooks.length === 1 ? "book" : "books"} found`;

    if (currentBooks.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    No books found. Try another search.
                </td>
            </tr>
        `;

        return;
    }

    currentBooks.forEach(book => {

        const row = document.createElement("tr");

        // BOOK TITLE

        const titleCell = document.createElement("td");

        titleCell.className = "book-title-cell";

        titleCell.textContent = book.book_title || "-";

        const idText = document.createElement("span");

        idText.className = "book-id";

        idText.textContent = `BOOK ID: ${book.id ?? "-"}`;

        titleCell.appendChild(idText);

        row.appendChild(titleCell);

        // AUTHOR

        addCell(row, book.authorName);

        // CATEGORY

        addCategoryCell(row, book.category);

        // PUBLISHER

        addCell(row, book.publisher);

        // PRICE

        addCell(
            row,
            book.price == null ? "-" : `₹${Number(book.price).toFixed(2)}`
        );

        // COPIES

        addCell(
            row,
            `${book.availableCopies ?? 0} / ${book.total_copies ?? 0}`
        );

        // STATUS

        const statusCell = document.createElement("td");

        const status = document.createElement("span");

        const isAvailable = Number(book.availableCopies || 0) > 0;

        status.className =
            `status-pill ${isAvailable ? "status-available" : "status-unavailable"}`;

        status.textContent =
            isAvailable ? "Available" : "Unavailable";

        statusCell.appendChild(status);

        row.appendChild(statusCell);

        // ACTION BUTTONS

        const actionCell = document.createElement("td");

        const actions = document.createElement("div");

        actions.className = "action-group";

        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.className = "row-btn edit-btn";

        editButton.type = "button";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => editBook(book));

        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.className = "row-btn delete-btn";

        deleteButton.type = "button";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener(
            "click",
            () => deleteBook(book.id)
        );

        actions.append(editButton, deleteButton);

        actionCell.appendChild(actions);

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });
}

// ADD TABLE CELL

function addCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "-";

    row.appendChild(cell);
}

// CATEGORY CELL

function addCategoryCell(row, value) {

    const cell = document.createElement("td");

    const pill = document.createElement("span");

    pill.className = "category-pill";

    pill.textContent = value || "-";

    cell.appendChild(pill);

    row.appendChild(cell);
}

// GET FORM DATA

function getFormData() {

    return {

        book_title: document.getElementById("book_title").value.trim(),

        authorName: document.getElementById("authorName").value.trim(),

        category: document.getElementById("category").value.trim(),

        publisher: document.getElementById("publisher").value.trim(),

        price: Number(document.getElementById("price").value),

        total_copies: Number(
            document.getElementById("total_copies").value
        ),

        availableCopies: Number(
            document.getElementById("availableCopies").value
        )

    };
}

// RESET FORM

function resetForm() {

    bookForm.reset();

    document.getElementById("bookId").value = "";

    document.getElementById("formTitle").textContent =
        "Add a new book";

    document.getElementById("saveButton").textContent =
        "＋ Add book";

    document.getElementById("formHint").textContent =
        "All fields are required.";
}

// EDIT BOOK

function editBook(book) {

    document.getElementById("bookId").value = book.id;

    document.getElementById("book_title").value =
        book.book_title ?? "";

    document.getElementById("authorName").value =
        book.authorName ?? "";

    document.getElementById("category").value =
        book.category ?? "";

    document.getElementById("publisher").value =
        book.publisher ?? "";

    document.getElementById("price").value =
        book.price ?? 0;

    document.getElementById("total_copies").value =
        book.total_copies ?? 0;

    document.getElementById("availableCopies").value =
        book.availableCopies ?? 0;

    document.getElementById("formTitle").textContent =
        `Update book #${book.id}`;

    document.getElementById("saveButton").textContent =
        "Save changes";

    document.getElementById("formHint").textContent =
        `You are editing book ID ${book.id}.`;

    document.getElementById("book-form").scrollIntoView({
        behavior: "smooth"
    });

    showMessage(`Book ${book.id} loaded into the form.`);
}

// ADD AND UPDATE BOOK

bookForm.addEventListener("submit", async event => {

    event.preventDefault();

    clearMessage();

    const id = document.getElementById("bookId").value;

    const book = getFormData();

    if (book.availableCopies > book.total_copies) {

        showMessage(
            "Available copies cannot be greater than total copies.",
            "error"
        );

        return;
    }

    try {

        if (id) {

            // PUT /api/books/{id}

            await apiRequest(`${API_URL}/${encodeURIComponent(id)}`, {

                method: "PUT",

                body: JSON.stringify(book)

            });

            showMessage(`Book ${id} updated successfully.`);

        } else {

            // POST /api/books

            await apiRequest(API_URL, {

                method: "POST",

                body: JSON.stringify(book)

            });

            showMessage("New book added successfully.");

        }

        resetForm();

        await getAllBooks();

    } catch (error) {

        showMessage(
            `Could not save book: ${error.message}`,
            "error"
        );

    }

});

// GET ALL BOOKS

async function getAllBooks() {

    clearMessage();

    setActiveTab("all");

    currentFilter = "all";

    try {

        // GET /api/books

        const data = await apiRequest(API_URL);

        renderBooks(data);

    } catch (error) {

        showMessage(
            `Could not load books: ${error.message}`,
            "error"
        );

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    Unable to connect to the API.
                </td>
            </tr>
        `;

    }
}

// GET BOOK BY ID

async function getBookById() {

    const id = document.getElementById("searchId").value.trim();

    if (!id) {
        return showMessage("Please enter a book ID.", "error");
    }

    try {

        // GET /api/books/{id}

        const data = await apiRequest(
            `${API_URL}/${encodeURIComponent(id)}`
        );

        renderBooks(data);

        showMessage(`Book ID ${id} retrieved successfully.`);

    } catch (error) {

        renderBooks([]);

        showMessage(
            `Book search failed: ${error.message}`,
            "error"
        );

    }
}

// GET BOOK BY AUTHOR

async function getBooksByAuthor() {

    const author =
        document.getElementById("searchAuthor").value.trim();

    if (!author) {
        return showMessage("Please enter an author name.", "error");
    }

    try {

        // GET /api/books/author/{authorName}

        const data = await apiRequest(
            `${API_URL}/author/${encodeURIComponent(author)}`
        );

        renderBooks(data);

        showMessage(`Search results for author: ${author}`);

    } catch (error) {

        showMessage(
            `Author search failed: ${error.message}`,
            "error"
        );

    }
}

// GET BOOK BY CATEGORY

async function getBooksByCategory() {

    const category =
        document.getElementById("searchCategory").value.trim();

    if (!category) {
        return showMessage("Please enter a category.", "error");
    }

    try {

        // GET /api/books/category/{category}

        const data = await apiRequest(
            `${API_URL}/category/${encodeURIComponent(category)}`
        );

        renderBooks(data);

        showMessage(`Search results for category: ${category}`);

    } catch (error) {

        showMessage(
            `Category search failed: ${error.message}`,
            "error"
        );

    }
}

// GET AVAILABLE BOOKS

async function getAvailableBooks() {

    try {

        // GET /api/books/available

        const data = await apiRequest(
            `${API_URL}/available`
        );

        renderBooks(data);

        setActiveTab("available");

        currentFilter = "available";

        showMessage("Available books loaded.");

    } catch (error) {

        showMessage(
            `Could not load available books: ${error.message}`,
            "error"
        );

    }
}

// GET UNAVAILABLE BOOKS

async function getUnavailableBooks() {

    try {

        // GET /api/books/unavailable

        const data = await apiRequest(
            `${API_URL}/unavailable`
        );

        renderBooks(data);

        setActiveTab("unavailable");

        currentFilter = "unavailable";

        showMessage("Unavailable books loaded.");

    } catch (error) {

        showMessage(
            `Could not load unavailable books: ${error.message}`,
            "error"
        );

    }
}

// DELETE BOOK

async function deleteBook(id) {

    if (!id) return;

    if (!confirm(
        `Are you sure you want to delete book ID ${id}?`
    )) {
        return;
    }

    try {

        // DELETE /api/books/{id}

        await apiRequest(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        showMessage(`Book ID ${id} deleted successfully.`);

        await refreshCurrentView();

    } catch (error) {

        showMessage(
            `Delete failed: ${error.message}`,
            "error"
        );

    }
}

// REFRESH CURRENT VIEW

async function refreshCurrentView() {

    if (currentFilter === "available") {
        return getAvailableBooks();
    }

    if (currentFilter === "unavailable") {
        return getUnavailableBooks();
    }

    return getAllBooks();
}

// ACTIVE FILTER TAB

function setActiveTab(tab) {

    document.querySelectorAll(".filter-tab").forEach(button => {
        button.classList.remove("selected");
    });

    const selected = document.getElementById(
        tab === "all" ? "allButton" :
        tab === "available" ? "availableButton" :
        "unavailableButton"
    );

    selected.classList.add("selected");
}

// BUTTON EVENTS

document.getElementById("refreshButton")
    .addEventListener("click", getAllBooks);

document.getElementById("allButton")
    .addEventListener("click", getAllBooks);

document.getElementById("availableButton")
    .addEventListener("click", getAvailableBooks);

document.getElementById("unavailableButton")
    .addEventListener("click", getUnavailableBooks);

document.getElementById("searchIdButton")
    .addEventListener("click", getBookById);

document.getElementById("searchAuthorButton")
    .addEventListener("click", getBooksByAuthor);

document.getElementById("searchCategoryButton")
    .addEventListener("click", getBooksByCategory);

document.getElementById("clearButton")
    .addEventListener("click", () => {

        resetForm();

        clearMessage();

    });

// LOAD BOOKS WHEN PAGE OPENS

getAllBooks();