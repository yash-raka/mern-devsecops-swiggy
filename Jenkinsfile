// Declarative Jenkins Pipeline: defines your entire CI/CD & DevSecOps workflow as code.
// WHY: Storing the pipeline in Git lets you track, review, and version-control automation
// alongside your app code instead of manually configuring steps in the Jenkins UI.
pipeline {
    // WHY: 'agent any' tells Jenkins to run this job on any available runner
    // (on your native Windows setup, that is your local Jenkins machine).
    agent any

    // Shared variables accessible across every stage so names and tags stay consistent.
    environment {
        FRONTEND_IMAGE = 'swiggy-frontend'
        BACKEND_IMAGE  = 'swiggy-backend'
        // WHY: Using Jenkins' built-in BUILD_NUMBER (e.g., :1, :2, :3) creates unique,
        // traceable versions instead of overwriting ':latest', which makes rollbacks easier.
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
    }

    stages {
        // Stage 1: Pulls your project code from Git into Jenkins' workspace folder.
        // WHY: 'checkout scm' automatically pulls the exact repo and branch set in the
        // Jenkins job, so you never have to hardcode URLs or branch names here.
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        // Stage 2: Builds fresh Docker images using your Phase 3 Dockerfiles.
        // WHY: 'bat' is used instead of 'sh' because Jenkins runs natively on Windows CMD.
        stage('Build Docker Images') {
            steps {
                // Builds the React multi-stage Nginx image from the root Dockerfile ('.')
                bat 'docker build -t %FRONTEND_IMAGE%:%IMAGE_TAG% .'
                // Builds the Node.js API image from ./backend/Dockerfile
                bat 'docker build -t %BACKEND_IMAGE%:%IMAGE_TAG% ./backend'
            }
        }

        // Stage 3 (DevSecOps): Scans both images for known CVEs before pushing them.
        // WHY: Catching HIGH/CRITICAL flaws early ("shift-left security") helps avoid
        // shipping vulnerable OS packages or libraries downstream.
        stage('Trivy Security Scan') {
            steps {
                // WHY: '--exit-code 0' logs findings without breaking your first test run.
                // Switch it to '--exit-code 1' later when you want vulnerabilities to fail the build.
                bat 'trivy image --severity HIGH,CRITICAL --exit-code 0 %FRONTEND_IMAGE%:%IMAGE_TAG%'
                bat 'trivy image --severity HIGH,CRITICAL --exit-code 0 %BACKEND_IMAGE%:%IMAGE_TAG%'
            }
        }

        // Stage 4: Tags and pushes both images to your Docker Hub account.
        // WHY: 'withCredentials' temporarily injects your saved 'dockerhub-credentials'
        // as masked variables so tokens/passwords stay out of Git and console logs.
        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    // Windows batch comments use REM (not //) inside a bat block.
                    bat '''
                        REM Pass password via stdin instead of -p so it avoids CLI warnings and process-list exposure.
                        echo %DOCKER_PASS%| docker login -u %DOCKER_USER% --password-stdin

                        REM Docker Hub requires the username/image:tag format before pushing.
                        docker tag %FRONTEND_IMAGE%:%IMAGE_TAG% %DOCKER_USER%/%FRONTEND_IMAGE%:%IMAGE_TAG%
                        docker tag %BACKEND_IMAGE%:%IMAGE_TAG% %DOCKER_USER%/%BACKEND_IMAGE%:%IMAGE_TAG%

                        REM Upload both versioned images so Kubernetes (Phase 5) can pull them.
                        docker push %DOCKER_USER%/%FRONTEND_IMAGE%:%IMAGE_TAG%
                        docker push %DOCKER_USER%/%BACKEND_IMAGE%:%IMAGE_TAG%
                    '''
                }
            }
        }
    }

    // Runs after the stages finish, regardless of whether the build succeeded or failed.
    post {
        always {
            // WHY: Logging out clears cached Docker Hub credentials from the machine so
            // subsequent jobs cannot accidentally reuse your authenticated session.
            bat 'docker logout'
        }
    }
}