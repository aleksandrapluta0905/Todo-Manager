# Todo Manager

**Todo Manager** is a full-stack web application designed to help users organize their daily tasks efficiently. The project focuses on a robust, scalable cloud infrastructure, leveraging AWS managed services to ensure high availability and security.

## Key Features
* **User Management:** Secure registration and authentication.
* **Task Management:** Create, update, and track personal to-do lists.
* **Media Support:** Attach images to specific tasks.
* **Reporting:** Generate and download CSV reports summarizing user activity.

## Tech Stack
* **Frontend:** React.js
* **Backend:** Java with Spring Boot
* **Database:** PostgreSQL (via Amazon RDS)

## Cloud Infrastructure (AWS)
The project is fully containerized and hosted on AWS, utilizing a custom-designed VPC architecture to ensure network isolation and security.



### Networking & Compute
* **Amazon VPC:** Custom network topology with **Public and Private Subnets** to isolate the database and backend logic from the public internet.
* **Amazon ECS (Fargate):** Runs the frontend and backend containers in a serverless fashion, eliminating the need to manage EC2 instances.
* **Application Load Balancer (ALB):** Acts as the single entry point, distributing incoming traffic across the application containers.
* **Amazon ECR:** Private registry used to store and manage Docker images for both the React and Spring Boot services.

### Security & Data
* **Amazon Cognito:** Handles the entire user lifecycle, including sign-up, sign-in, and JWT-based session management.
* **Amazon RDS:** Managed relational database service used to store task metadata.
* **Amazon S3:** Scalable object storage for hosting user-uploaded images.
* **AWS Secrets Manager:** Securely stores and rotates sensitive credentials, such as database password.

### Serverless & Monitoring
* **AWS Lambda:** Triggered to handle asynchronous tasks, specifically the generation of **CSV reports**, keeping the main backend lightweight.
* **Amazon CloudWatch:** Centralized logging system for monitoring container health and application performance (logs from both ECS and Lambda).

---

## Getting Started & Deployment

Follow these steps to configure your environment and deploy the infrastructure using Terraform.

### 1. Prerequisites & AWS Authentication
Before running any commands, you must configure your local machine to communicate with your AWS account:
* **AWS CLI:** Ensure you have the AWS CLI installed.
* **Credentials:** Log in to the **AWS Management Console**, generate your `aws_access_key_id`, `aws_secret_access_key` and `aws_session_token`.
* **Local Configuration:** go to directory named `.aws` in your home folder and save these credentials in a file named `credentials`.

### 2. Initial Infrastructure (Pre-requisites)
To set up the foundational components (ECR Repository and Secrets Manager placeholders), navigate to the pre-requisites directory:
1. Open your terminal and go to `cloud-infrastructure/pre-req`.
2. Run `terraform init` to initialize the working directory.
3. Run `terraform apply` to create the ECR repository and the Secrets Manager container.

### 3. Manual Secret Configuration
For security reasons, sensitive database credentials must be added manually:
1. Navigate to the **AWS Secrets Manager** console.
2. Locate the `db_credentials` secret created in the previous step.
3. Add the following key-value pairs:
    * `db_username`: Your desired database username.
    * `db_password`: A strong password for your RDS instance.

### 4. Docker Images (ECR Push)
You need to upload your application images to AWS before deploying the full stack:
1. Go to the **Amazon ECR** console and select the `app-repo` repository.
2. Click on the **"View push commands"** button.
3. Follow the instructions provided there to:
    * Authenticate your Docker CLI to the ECR registry.
    * Build your Backend and Frontend images locally.
    * Tag and push the images to the repository.

### 5. Final Infrastructure Deployment
Once the images are in ECR and secrets are stored, you can deploy the remaining services:
1. Navigate to the main `cloud-infrastructure` directory.
2. Run `terraform init`.
3. Run `terraform apply` to provision the entire environment.

---