const API_BASE = "/api/v1";
const storageKeys = {
  token: "backend-demo-token",
  user: "backend-demo-user",
};

const state = {
  token: localStorage.getItem(storageKeys.token) || "",
  user: JSON.parse(localStorage.getItem(storageKeys.user) || "null"),
  editingEventId: null,
  events: [],
  bookings: [],
  activeView: "overview",
};

const page = document.body;

const getElement = (selector) => document.querySelector(selector);

const messageBox = getElement("#message-box");

const showMessage = (text, type = "success") => {
  if (!messageBox) {
    return;
  }

  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
};

const clearMessage = () => {
  if (!messageBox) {
    return;
  }

  messageBox.className = "message hidden";
  messageBox.textContent = "";
};

const saveSession = (payload) => {
  state.token = payload.token;
  state.user = payload.user;
  localStorage.setItem(storageKeys.token, payload.token);
  localStorage.setItem(storageKeys.user, JSON.stringify(payload.user));
};

const clearSession = () => {
  state.token = "";
  state.user = null;
  state.events = [];
  state.bookings = [];
  state.editingEventId = null;
  localStorage.removeItem(storageKeys.token);
  localStorage.removeItem(storageKeys.user);
};

const redirectTo = (path) => {
  window.location.href = path;
};

const apiRequest = async (path, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const raw = await response.text();
  const data = raw ? JSON.parse(raw) : {};

  if (!response.ok) {
    const detailText = Array.isArray(data.details)
      ? data.details.join(", ")
      : Array.isArray(data.errors)
        ? data.errors.join(", ")
        : data.message || "Request failed";
    throw new Error(detailText);
  }

  return data;
};

const formatDate = (value) =>
  new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });

const toDateInputValue = (value) => {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
};

const initializeLoginPage = () => {
  if (!getElement("#login-form")) {
    return;
  }

  if (state.token && state.user) {
    redirectTo("/dashboard");
    return;
  }

  getElement("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      saveSession(response.data);
      redirectTo("/dashboard");
    } catch (error) {
      showMessage(error.message, "error");
    }
  });
};

const initializeRegisterPage = () => {
  if (!getElement("#register-form")) {
    return;
  }

  if (state.token && state.user) {
    redirectTo("/dashboard");
    return;
  }

  getElement("#register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      saveSession(response.data);
      redirectTo("/dashboard");
    } catch (error) {
      showMessage(error.message, "error");
    }
  });
};

const setActiveView = (viewName) => {
  state.activeView = viewName;

  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `${viewName}-view`);
  });
};

const getRoleDescription = () => {
  if (!state.user) {
    return "";
  }

  if (state.user.role === "admin") {
    return "Admin access lets you monitor every event and all bookings across the system.";
  }

  return "User access focuses on booking events, tracking your reservations, and managing what you created.";
};

const renderOverview = () => {
  getElement("#welcome-text").textContent = `Welcome, ${state.user.name}`;
  getElement("#sidebar-user-name").textContent = state.user.name;
  getElement("#role-pill").textContent = state.user.role;
  getElement("#stat-role").textContent = state.user.role;
  getElement("#stat-events").textContent = String(state.events.length);
  getElement("#stat-bookings").textContent = String(state.bookings.length);
  getElement("#role-description").textContent = getRoleDescription();

  if (state.user.role === "admin") {
    getElement("#overview-title").textContent = "Admin workspace";
    getElement("#overview-copy").textContent =
      "You can review all events, inspect all bookings, and edit or remove any event when needed.";
    getElement("#bookings-title").textContent = "All Bookings";
  } else {
    getElement("#overview-title").textContent = "User workspace";
    getElement("#overview-copy").textContent =
      "Browse events, book available seats, review your own bookings, and edit only the events you created.";
    getElement("#bookings-title").textContent = "My Bookings";
  }
};

const canManageEvent = (event) =>
  state.user && (state.user.role === "admin" || event.createdBy?._id === state.user.id);

const renderEvents = () => {
  const eventsList = getElement("#events-list");

  if (!state.events.length) {
    eventsList.innerHTML = '<div class="empty-state">No events available yet. Create one or refresh after data changes.</div>';
    return;
  }

  eventsList.innerHTML = state.events
    .map((event) => {
      const managementActions = canManageEvent(event)
        ? `
          <button class="inline-button" type="button" data-action="edit-event" data-id="${event._id}">Edit</button>
          <button class="inline-button danger" type="button" data-action="delete-event" data-id="${event._id}">Delete</button>
        `
        : "";

      const bookingAction =
        state.user.role === "user"
          ? `<button class="inline-button" type="button" data-action="book-event" data-id="${event._id}">Book 1 seat</button>`
          : "";

      return `
        <article class="item-card">
          <h4>${event.title}</h4>
          <p>${event.description}</p>
          <p>Location: ${event.location}</p>
          <p>Date: ${formatDate(event.date)}</p>
          <p>Capacity: ${event.capacity}</p>
          <p>Created by: ${event.createdBy?.name || "Unknown"}</p>
          <div class="item-actions">
            ${bookingAction}
            ${managementActions}
          </div>
        </article>
      `;
    })
    .join("");
};

const renderBookings = () => {
  const bookingsList = getElement("#bookings-list");

  if (!state.bookings.length) {
    bookingsList.innerHTML = '<div class="empty-state">No bookings found for this view yet.</div>';
    return;
  }

  bookingsList.innerHTML = state.bookings
    .map((booking) => {
      const canCancel =
        booking.status !== "cancelled" &&
        (state.user.role === "admin" || booking.user?._id === state.user.id);

      return `
        <article class="item-card">
          <h4>${booking.event?.title || "Untitled event"}</h4>
          <p>Booked by: ${booking.user?.name || "Unknown user"}</p>
          <p>Location: ${booking.event?.location || "N/A"}</p>
          <p>Date: ${booking.event?.date ? formatDate(booking.event.date) : "N/A"}</p>
          <p>Seats: ${booking.seats}</p>
          <p>Status: ${booking.status}</p>
          ${
            canCancel
              ? `<div class="item-actions">
                   <button class="inline-button danger" type="button" data-action="cancel-booking" data-id="${booking._id}">Cancel booking</button>
                 </div>`
              : ""
          }
        </article>
      `;
    })
    .join("");
};

const resetEventForm = () => {
  state.editingEventId = null;
  const form = getElement("#event-form");
  form.reset();
  form.eventId.value = "";
  getElement("#event-form-title").textContent = "Create Event";
  getElement("#event-submit-button").textContent = "Create event";
  getElement("#cancel-edit-button").classList.add("hidden");
};

const startEditingEvent = (event) => {
  const form = getElement("#event-form");
  state.editingEventId = event._id;
  form.eventId.value = event._id;
  form.title.value = event.title;
  form.description.value = event.description;
  form.location.value = event.location;
  form.date.value = toDateInputValue(event.date);
  form.capacity.value = event.capacity;
  getElement("#event-form-title").textContent = "Update Event";
  getElement("#event-submit-button").textContent = "Save changes";
  getElement("#cancel-edit-button").classList.remove("hidden");
  setActiveView("events");
};

const fetchDashboardData = async () => {
  try {
    const [eventsResponse, bookingsResponse] = await Promise.all([
      apiRequest("/events"),
      apiRequest("/bookings"),
    ]);

    state.events = eventsResponse.items || [];
    state.bookings = bookingsResponse.items || [];
    renderOverview();
    renderEvents();
    renderBookings();
    getElement("#connection-status").textContent = "API connected";
  } catch (error) {
    getElement("#connection-status").textContent = "Connection issue";
    showMessage(error.message, "error");
  }
};

const initializeDashboardPage = () => {
  if (!getElement("#dashboard-shell") && !document.querySelector(".dashboard-shell")) {
    return;
  }

  if (!state.token || !state.user) {
    redirectTo("/");
    return;
  }

  renderOverview();
  setActiveView("overview");

  document.querySelectorAll(".nav-button").forEach((button) => {
    button.addEventListener("click", () => setActiveView(button.dataset.view));
  });

  getElement("#logout-button").addEventListener("click", () => {
    clearSession();
    redirectTo("/");
  });

  getElement("#refresh-button").addEventListener("click", async () => {
    clearMessage();
    await fetchDashboardData();
  });

  getElement("#cancel-edit-button").addEventListener("click", resetEventForm);

  getElement("#event-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: formData.get("title"),
      description: formData.get("description"),
      location: formData.get("location"),
      date: new Date(formData.get("date")).toISOString(),
      capacity: Number(formData.get("capacity")),
    };

    const method = state.editingEventId ? "PATCH" : "POST";
    const path = state.editingEventId ? `/events/${state.editingEventId}` : "/events";

    try {
      await apiRequest(path, {
        method,
        body: JSON.stringify(payload),
      });

      showMessage(state.editingEventId ? "Event updated successfully." : "Event created successfully.");
      resetEventForm();
      await fetchDashboardData();
      setActiveView("events");
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  getElement("#events-list").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const eventId = button.dataset.id;

    try {
      if (action === "edit-event") {
        const response = await apiRequest(`/events/${eventId}`);
        startEditingEvent(response.data);
        return;
      }

      if (action === "delete-event") {
        await apiRequest(`/events/${eventId}`, { method: "DELETE" });
        showMessage("Event deleted successfully.");
        if (state.editingEventId === eventId) {
          resetEventForm();
        }
        await fetchDashboardData();
        return;
      }

      if (action === "book-event") {
        await apiRequest(`/bookings/events/${eventId}`, {
          method: "POST",
          body: JSON.stringify({ seats: 1 }),
        });
        showMessage("Booking created successfully.");
        await fetchDashboardData();
        setActiveView("bookings");
      }
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  getElement("#bookings-list").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action='cancel-booking']");
    if (!button) {
      return;
    }

    try {
      await apiRequest(`/bookings/${button.dataset.id}/cancel`, { method: "PATCH" });
      showMessage("Booking cancelled successfully.");
      await fetchDashboardData();
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  fetchDashboardData();
};

initializeLoginPage();
initializeRegisterPage();
initializeDashboardPage();
