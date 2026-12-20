# easyJOBFILL

## General notes:

* To set up the project, you need to install PostgreSQL and WildFly. The PostgreSQL set up
  scripts can be found in the postgresql/ directory. Once you've installed PostgreSQL,
  you need to set up the database by running "./scripts/main.sh postgresql setup".

* The project is built with React Native for the mobile app, React JS for the webapp
  and Java for the backend. The Java EAR file can be built and deployed by running
  the following command: "./scripts/main.sh backend deploy"

* To run the website, you can use the "website setup" action in the main.sh script.
  E.g.: ./scripts/main.sh website setup
  Note however, that this requires a few things to be set up on your system.

* To run the app, you can run the "app setup" action in the main.sh script.
  Like the website, you will have to have a few things set up on your system.
  (Please refer to the script to see what needs to be set up.)

## General source code notes:

* The account type "Employer" is referred to as "Employee" in all non-UI code but it is
  referred to as "Employer" in all UI code. Account types "Recruiter" and "Search Firm"
  are referred to as they are in both UI and non-UI code.
