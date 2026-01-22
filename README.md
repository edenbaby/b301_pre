# Django-React Integration Project

## Prerequisites

Before you begin, ensure you have met the following requirements:

- Node.js and npm installed on your system.
- Python and Django installed on your system.

## Installation and Setup

1. Clone this repository to your local machine:

   ```bash
   git clone https://github.com/your-username/django-react-integration.git
   ```

2. Change into the project directory:

   ```bash
   cd Django-React
   ```

3. Set up the Django backend:

   - Create a virtual environment:

     ```bash
     python -m venv venv
     ```

   - Activate the virtual environment:

     - On Windows:

       ```bash
       venv\Scripts\activate
       ```

     - On macOS and Linux:

       ```bash
       source venv/bin/activate
       ```

   - Install Django and other dependencies:

     ```bash
     pip install -r requirements.txt
     ```

   - Apply migrations and run the Django server:

     ```bash
     python manage.py migrate
     python manage.py runserver
     ```

   The Django API should now be accessible at http://localhost:8000/api/student/.

4. Set up the React frontend:

   - Change into the `frontend` directory:

     ```bash
     cd frontend
     ```

   - Install frontend dependencies:

     ```bash
     npm install
     ```

   - Start the React development server:

     ```bash
     npm start
     ```

   The React frontend should now be accessible at http://localhost:3000/.

## Usage

1. Access the React frontend at http://localhost:3000/.

2. Enter your name and email in the form on the homepage and click "Submit."

3. The data you entered will be displayed on the same page.

4. To view the data in the Django Rest Framework, visit http://localhost:8000/api/student/ in your browser or use an API client like [Postman](https://www.postman.com/).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
