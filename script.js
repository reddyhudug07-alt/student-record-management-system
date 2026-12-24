
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML elements
    const studentForm = document.getElementById("studentForm");

    const usnInput = document.getElementById("usn");
    const nameInput = document.getElementById("name");
    const ageInput = document.getElementById("age");
    const departmentInput = document.getElementById("department");
    const emailInput = document.getElementById("email");

    const studentTable = document.getElementById("studentTable");
    const searchInput = document.getElementById("search");
    const searchBtn = document.getElementById("searchBtn");
    const searchError = document.getElementById("searchError");

    // Error elements
    const usnError = document.getElementById("usnError");
    const nameError = document.getElementById("nameError");
    const ageError = document.getElementById("ageError");
    const departmentError = document.getElementById("departmentError");
    const emailError = document.getElementById("emailError");

    const totalStudentsElement = document.getElementById("totalStudents");

    // Check required HTML elements
    if (
        !studentForm ||
        !usnInput ||
        !nameInput ||
        !ageInput ||
        !departmentInput ||
        !emailInput ||
        !studentTable ||
        !searchInput
    ) {
        console.error("Required HTML elements are missing!");
        return;
    }

    // Validation patterns
    const usnPattern = /^1KS\d{2}[A-Z]{2}\d{3}$/;
    const namePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Load student records
    let students = [];

    try {
        const savedStudents = JSON.parse(
            localStorage.getItem("students") || "[]"
        );

        if (Array.isArray(savedStudents)) {

            students = savedStudents.filter(student =>
                student &&
                typeof student.usn === "string" &&
                usnPattern.test(student.usn) &&
                typeof student.name === "string" &&
                namePattern.test(student.name.trim()) &&
                Number.isSafeInteger(Number(student.age)) &&
                Number(student.age) >= 1 &&
                Number(student.age) <= 120 &&
                typeof student.department === "string" &&
                /^[A-Za-z ]+$/.test(student.department.trim()) &&
                typeof student.email === "string" &&
                emailPattern.test(student.email.trim())
            );

            // Remove duplicate USNs
            students = students.filter((student, index, array) =>
                array.findIndex(item =>
                    item.usn === student.usn
                ) === index
            );
        }

    } catch (error) {
        console.error("Error loading student records:", error);
        students = [];
    }

    // Save student records
    function saveStudents() {

        try {
            localStorage.setItem(
                "students",
                JSON.stringify(students)
            );

            return true;

        } catch (error) {
            alert("Unable to save student records!");
            console.error(error);
            return false;
        }
    }

    // Clear validation errors
    function clearErrors() {

        if (usnError) usnError.textContent = "";
        if (nameError) nameError.textContent = "";
        if (ageError) ageError.textContent = "";
        if (departmentError) departmentError.textContent = "";
        if (emailError) emailError.textContent = "";
    }

    // Automatically uppercase USN
    usnInput.addEventListener("input", function () {

        this.value = this.value.toUpperCase();

        if (usnError) {
            usnError.textContent = "";
        }
    });

    // Clear errors while typing
    nameInput.addEventListener("input", () => {
        if (nameError) nameError.textContent = "";
    });

    ageInput.addEventListener("input", () => {
        if (ageError) ageError.textContent = "";
    });

    departmentInput.addEventListener("input", () => {
        if (departmentError) departmentError.textContent = "";
    });

    emailInput.addEventListener("input", () => {
        if (emailError) emailError.textContent = "";
    });

    // Validate student details
    function validateStudent(usn, name, age, department, email) {

        clearErrors();

        let isValid = true;

        // USN validation
        if (!usnPattern.test(usn)) {

            if (usnError) {
                usnError.textContent =
                    "Invalid USN! Example: 1KS25CS001";
            }

            isValid = false;

        } else if (students.some(student => student.usn === usn)) {

            if (usnError) {
                usnError.textContent =
                    "This USN already exists!";
            }

            isValid = false;
        }

        // Name validation
        if (!namePattern.test(name)) {

            if (nameError) {
                nameError.textContent =
                    "Enter a valid name using letters only.";
            }

            isValid = false;
        }

        // Age validation
        const studentAge = Number(age);

        if (
            age === "" ||
            !Number.isSafeInteger(studentAge) ||
            studentAge < 1 ||
            studentAge > 120
        ) {

            if (ageError) {
                ageError.textContent =
                    "Enter a valid age between 1 and 120.";
            }

            isValid = false;
        }

        // Department validation
        if (
            department === "" ||
            !/^[A-Za-z ]+$/.test(department)
        ) {

            if (departmentError) {
                departmentError.textContent =
                    "Enter a valid department.";
            }

            isValid = false;
        }

        // Email validation
        if (!emailPattern.test(email)) {

            if (emailError) {
                emailError.textContent =
                    "Enter a valid email address.";
            }

            isValid = false;
        }

        return isValid;
    }

    // Update dashboard
    function updateDashboard() {

        if (totalStudentsElement) {
            totalStudentsElement.textContent = students.length;
        }
    }

    // Display student records
    function displayStudents(records = students) {

        studentTable.innerHTML = "";

        if (records.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No student records found.";

            row.appendChild(cell);
            studentTable.appendChild(row);

            updateDashboard();
            return;
        }

        records.forEach(student => {

            const row = document.createElement("tr");

            // Display student details
            [
                student.usn,
                student.name,
                student.age,
                student.department,
                student.email
            ].forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);
            });

            // Delete button
            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {
                deleteStudent(student.usn);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            studentTable.appendChild(row);
        });

        updateDashboard();
    }

    // Add student record
    studentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const usn = usnInput.value.trim().toUpperCase();
        const name = nameInput.value.trim();
        const age = ageInput.value.trim();
        const department = departmentInput.value.trim();
        const email = emailInput.value.trim();

        // Validate details
        if (!validateStudent(usn, name, age, department, email)) {
            return;
        }

        // Create student object
        const student = {
            usn: usn,
            name: name,
            age: Number(age),
            department: department,
            email: email
        };

        students.push(student);

        // Save before updating the display
        if (!saveStudents()) {
            students.pop();
            return;
        }

        displayStudents();

        alert("Student added successfully!");

        // Reset form
        studentForm.reset();
        clearErrors();
        searchInput.value = "";

        if (searchError) {
            searchError.textContent = "";
        }
    });

    // Delete student record
    function deleteStudent(usn) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        const previousStudents = [...students];

        students = students.filter(student =>
            student.usn !== usn
        );

        if (!saveStudents()) {
            students = previousStudents;
            return;
        }

        searchStudents();

        alert("Student deleted successfully!");
    }

    // Search student by USN or name
    function searchStudents() {

        const searchValue = searchInput.value.trim();

        if (searchError) {
            searchError.textContent = "";
        }

        if (searchValue === "") {

            if (searchError) {
                searchError.textContent =
                    "Please enter a USN or student name!";
            }

            displayStudents();
            return;
        }

        const upperValue = searchValue.toUpperCase();

        let filteredStudents = [];

        // Search by USN
        if (/^1KS/i.test(searchValue) || /\d/.test(searchValue)) {

            if (!usnPattern.test(upperValue)) {

                if (searchError) {
                    searchError.textContent =
                        "Invalid USN! Example: 1KS25CS001";
                }

                displayStudents();
                return;
            }

            filteredStudents = students.filter(student =>
                student.usn === upperValue
            );

        } else {

            // Search by name
            filteredStudents = students.filter(student =>
                student.name.toLowerCase().includes(
                    searchValue.toLowerCase()
                )
            );
        }

        if (filteredStudents.length === 0) {

            if (searchError) {
                searchError.textContent =
                    "Student not found! Please check your search.";
            }
        }

        displayStudents(filteredStudents);
    }

    // Search button click
    if (searchBtn) {
        searchBtn.addEventListener("click", searchStudents);
    }

    // Press Enter to search
    searchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            event.preventDefault();
            searchStudents();
        }
    });

    // Clear search error while typing
    searchInput.addEventListener("input", function () {

        if (searchError) {
            searchError.textContent = "";
        }

        if (this.value.trim() === "") {
            displayStudents();
        }
    });

    // Initial display
    displayStudents();

});
