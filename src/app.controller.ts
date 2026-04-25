import { Controller, Get, Header } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html')
  index(): string {
    return this.page('Redirecting', '<script>location.href="/login";</script>');
  }

  @Get('login')
  @Header('Content-Type', 'text/html')
  login(): string {
    return this.page(
      'Login',
      `
      <main class="auth-shell">
        <section class="auth-panel">
          <h1>Login</h1>
          <form id="loginForm">
            <label>Email<input name="email" type="email" autocomplete="email" required /></label>
            <label>Password<input name="password" type="password" autocomplete="current-password" minlength="6" required /></label>
            <button id="loginBtn" type="submit">Login</button>
          </form>
          <p id="message" class="message"></p>
          <button class="secondary full" id="registerBtn" type="button">Register new account</button>
        </section>
      </main>
      <script>
        const form = document.querySelector('#loginForm');
        const message = document.querySelector('#message');
        const loginBtn = document.querySelector('#loginBtn');
        document.querySelector('#registerBtn').addEventListener('click', () => location.href = '/register');

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          message.textContent = '';
          loginBtn.disabled = true;
          const payload = Object.fromEntries(new FormData(form).entries());

          try {
            const response = await fetch('/user/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (!response.ok) throw new Error(readError(data, 'Login failed'));

            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            location.href = '/home';
          } catch (error) {
            message.textContent = error.message;
          } finally {
            loginBtn.disabled = false;
          }
        });
      </script>
      `,
    );
  }

  @Get('register')
  @Header('Content-Type', 'text/html')
  register(): string {
    return this.page(
      'Register',
      `
      <main class="auth-shell">
        <section class="auth-panel">
          <h1>Register</h1>
          <form id="registerForm">
            <label>Name<input name="name" autocomplete="name" required /></label>
            <label>Email<input name="email" type="email" autocomplete="email" required /></label>
            <label>Password<input name="password" type="password" autocomplete="new-password" minlength="6" required /></label>
            <button id="registerSubmit" type="submit">Create account</button>
          </form>
          <p id="message" class="message"></p>
          <button class="secondary full" id="loginBtn" type="button">Back to login</button>
        </section>
      </main>
      <script>
        const form = document.querySelector('#registerForm');
        const message = document.querySelector('#message');
        const registerSubmit = document.querySelector('#registerSubmit');
        document.querySelector('#loginBtn').addEventListener('click', () => location.href = '/login');

        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          message.textContent = '';
          registerSubmit.disabled = true;
          const payload = Object.fromEntries(new FormData(form).entries());

          try {
            const response = await fetch('/user', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (!response.ok) throw new Error(readError(data, 'Register failed'));

            message.classList.add('ok');
            message.textContent = 'Account created. Redirecting to login...';
            setTimeout(() => location.href = '/login', 700);
          } catch (error) {
            message.classList.remove('ok');
            message.textContent = error.message;
          } finally {
            registerSubmit.disabled = false;
          }
        });
      </script>
      `,
    );
  }

  @Get('home')
  @Header('Content-Type', 'text/html')
  home(): string {
    return this.page(
      'Home',
      `
      <main class="home-shell">
        <header class="topbar">
          <div>
            <p class="eyebrow">Tasks</p>
            <h1>My Tasks</h1>
          </div>
          <div class="top-actions">
            <span class="badge" id="userBadge">Loading...</span>
            <button class="secondary" id="logoutBtn" type="button">Logout</button>
          </div>
        </header>

        <section class="panel">
          <form id="taskForm" class="task-form">
            <label>Title<input name="title" placeholder="Example: Buy milk" required /></label>
            <label class="check"><input name="completed" type="checkbox" /> Completed</label>
            <button id="createTaskBtn" type="submit">Create task</button>
          </form>
          <p id="message" class="message"></p>
        </section>

        <section class="panel">
          <div class="table-caption">
            <h2>Tasks table</h2>
            <span class="muted">Columns: id, title, completed, userId</span>
          </div>
          <div id="tableWrap"></div>
        </section>
      </main>
      <script>
        const token = localStorage.getItem('accessToken');
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

        if (!token) location.href = '/login';

        const userBadge = document.querySelector('#userBadge');
        const logoutBtn = document.querySelector('#logoutBtn');
        const taskForm = document.querySelector('#taskForm');
        const createTaskBtn = document.querySelector('#createTaskBtn');
        const message = document.querySelector('#message');
        const tableWrap = document.querySelector('#tableWrap');

        userBadge.textContent = currentUser ? currentUser.email : 'Logged in';

        function authHeaders() {
          return {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + localStorage.getItem('accessToken'),
          };
        }

        function setMessage(text, ok = false) {
          message.textContent = text;
          message.classList.toggle('ok', ok);
        }

        function renderTasks(tasks) {
          if (!tasks.length) {
            tableWrap.innerHTML = '<div class="empty">No tasks yet. Create your first task above.</div>';
            return;
          }

          tableWrap.innerHTML = \`
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Completed</th>
                  <th>User ID</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                \${tasks.map((task) => \`
                  <tr>
                    <td>\${task.id}</td>
                    <td>\${task.title}</td>
                    <td>
                      <label class="inline-check">
                        <input type="checkbox" data-toggle="\${task.id}" \${task.completed ? 'checked' : ''} />
                        \${task.completed ? 'Done' : 'Open'}
                      </label>
                    </td>
                    <td>\${task.userId}</td>
                    <td><button class="danger" data-delete="\${task.id}" type="button">Delete</button></td>
                  </tr>
                \`).join('')}
              </tbody>
            </table>
          \`;

          tableWrap.querySelectorAll('[data-toggle]').forEach((input) => {
            input.addEventListener('change', async () => {
              await updateTask(Number(input.dataset.toggle), { completed: input.checked });
            });
          });

          tableWrap.querySelectorAll('[data-delete]').forEach((button) => {
            button.addEventListener('click', async () => {
              await deleteTask(Number(button.dataset.delete));
            });
          });
        }

        async function loadTasks() {
          const response = await fetch('/tasks', { headers: authHeaders() });
          const data = await response.json();

          if (!response.ok) throw new Error(readError(data, 'Load tasks failed'));

          renderTasks(data);
        }

        async function updateTask(id, payload) {
          const response = await fetch('/tasks/' + id, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify(payload),
          });
          const data = await response.json();

          if (!response.ok) {
            setMessage(readError(data, 'Update task failed'));
            return;
          }

          setMessage('Task updated', true);
          await loadTasks();
        }

        async function deleteTask(id) {
          const response = await fetch('/tasks/' + id, {
            method: 'DELETE',
            headers: authHeaders(),
          });
          const data = await response.json();

          if (!response.ok) {
            setMessage(readError(data, 'Delete task failed'));
            return;
          }

          setMessage('Task deleted', true);
          await loadTasks();
        }

        taskForm.addEventListener('submit', async (event) => {
          event.preventDefault();
          setMessage('');
          createTaskBtn.disabled = true;
          const formData = new FormData(taskForm);
          const payload = {
            title: formData.get('title'),
            completed: formData.get('completed') === 'on',
          };

          try {
            const response = await fetch('/tasks', {
              method: 'POST',
              headers: authHeaders(),
              body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (!response.ok) throw new Error(readError(data, 'Create task failed'));

            taskForm.reset();
            setMessage('Task created', true);
            await loadTasks();
          } catch (error) {
            setMessage(error.message);
          } finally {
            createTaskBtn.disabled = false;
          }
        });

        logoutBtn.addEventListener('click', () => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('currentUser');
          location.href = '/login';
        });

        loadTasks().catch((error) => {
          setMessage(error.message);
          if (error.message.toLowerCase().includes('token')) {
            setTimeout(() => location.href = '/login', 700);
          }
        });
      </script>
      `,
    );
  }

  private page(title: string, body: string): string {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <style>
      :root {
        color-scheme: light;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #f5f7fa;
        color: #182230;
      }

      * { box-sizing: border-box; }

      body {
        margin: 0;
        min-height: 100vh;
        background:
          linear-gradient(180deg, rgba(255,255,255,0.92), rgba(245,247,250,0.98)),
          url("https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=80") center / cover fixed;
      }

      button, input { font: inherit; }

      .auth-shell {
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
      }

      .auth-panel, .panel {
        border: 1px solid #d9dee7;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.94);
        box-shadow: 0 18px 44px rgba(22, 30, 44, 0.08);
      }

      .auth-panel {
        width: min(420px, 100%);
        padding: 24px;
      }

      .home-shell {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
        padding: 32px 0;
        display: grid;
        gap: 18px;
      }

      .topbar, .top-actions, .table-caption, .task-form {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .topbar, .table-caption {
        justify-content: space-between;
      }

      h1, h2, p { margin: 0; }

      h1 {
        font-size: clamp(30px, 4vw, 48px);
        line-height: 1;
      }

      h2 { font-size: 18px; }

      .eyebrow {
        color: #1f8a70;
        font-weight: 800;
        margin-bottom: 6px;
      }

      form {
        display: grid;
        gap: 12px;
      }

      .task-form {
        flex-wrap: wrap;
        padding: 18px;
      }

      .task-form label:first-child {
        flex: 1 1 320px;
      }

      label {
        display: grid;
        gap: 6px;
        color: #415064;
        font-size: 13px;
        font-weight: 700;
      }

      input {
        width: 100%;
        min-height: 44px;
        border: 1px solid #ccd4df;
        border-radius: 6px;
        padding: 0 12px;
        background: #fff;
        color: #182230;
        outline: none;
      }

      input:focus {
        border-color: #1f8a70;
        box-shadow: 0 0 0 3px rgba(31, 138, 112, 0.15);
      }

      .check, .inline-check {
        display: inline-flex;
        align-items: center;
        grid-auto-flow: column;
        gap: 8px;
      }

      .check input, .inline-check input {
        width: 18px;
        min-height: 18px;
      }

      button {
        min-height: 42px;
        border: 0;
        border-radius: 6px;
        padding: 0 14px;
        background: #1f8a70;
        color: white;
        cursor: pointer;
        font-weight: 800;
      }

      button.secondary {
        border: 1px solid #ccd4df;
        background: white;
        color: #263241;
      }

      button.danger {
        background: #b42318;
      }

      button.full { width: 100%; margin-top: 12px; }

      button:disabled {
        cursor: wait;
        opacity: 0.72;
      }

      .message {
        min-height: 22px;
        margin-top: 12px;
        color: #b42318;
        font-size: 14px;
        font-weight: 700;
      }

      .message.ok { color: #1f8a70; }

      .badge {
        display: inline-flex;
        align-items: center;
        min-height: 34px;
        padding: 0 12px;
        border: 1px solid #d8dee8;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.78);
        color: #415064;
        font-size: 14px;
        white-space: nowrap;
      }

      .muted {
        color: #66758a;
        font-size: 14px;
      }

      .table-caption {
        padding: 18px;
        border-bottom: 1px solid #e2e6ed;
      }

      table {
        width: 100%;
        border-collapse: collapse;
      }

      th, td {
        padding: 14px 18px;
        border-bottom: 1px solid #edf0f4;
        text-align: left;
        vertical-align: middle;
      }

      th {
        color: #59677a;
        font-size: 12px;
        text-transform: uppercase;
      }

      .empty {
        padding: 28px 18px;
        color: #66758a;
      }

      @media (max-width: 760px) {
        .topbar, .top-actions, .table-caption {
          display: grid;
          justify-content: stretch;
        }

        th:nth-child(4), td:nth-child(4) {
          display: none;
        }
      }
    </style>
  </head>
  <body>
    ${body}
    <script>
      function readError(data, fallback) {
        if (Array.isArray(data.message)) return data.message.join(', ');
        return data.message || fallback;
      }
    </script>
  </body>
</html>`;
  }
}
