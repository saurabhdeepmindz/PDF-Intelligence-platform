// @file          Jenkinsfile
// @module        Pipeline
//
// @description
// Build and security pipeline of the repository. In plain words: install exactly what the lock files say, check, test, build, list the components of the release, audit the dependencies, scan for secrets and weak code, build one image per service, and read the branch rules. It is the only place that builds a release image. There is no deploy stage: deployment is added when the hosting is decided.
//
// @story         US-PLT00-005
// @lld-file      docs/modules/PLT/lld/LLD-EPIC-PLT-00-security-baseline-v0.1.md
// @owasp A06 AC-SEC-PLT-32  (SC-A06-01)
// @owasp A06 AC-SEC-PLT-33  (SC-A06-02)
// @owasp A06 AC-SEC-PLT-34  (SC-A06-03)
// @owasp A06 AC-SEC-PLT-35  (SC-A06-04)
// @owasp A06 AC-SEC-PLT-36  (SC-A06-05)
// @owasp A08 AC-SEC-PLT-43  (SC-A08-01)
// @status        written by create-ci-cd; not yet run on a build server
//
// Needs on the build server: the Docker pipeline plugin, runners with the label `docker`, and the credential `repo-readonly-token` (read-only; reads the branch rules). The release number is the parameter RELEASE.

pipeline {
    agent none

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '30'))
    }

    parameters {
        string(name: 'RELEASE', defaultValue: 'unreleased', description: 'Release number for the component list and the image tag')
    }

    stages {
        stage('lockedInstall') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh 'npm ci' }
                dir('frontend') { sh 'npm ci' }
            }
        }

        stage('staticChecks') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh 'npm run lint --if-present' }
                dir('frontend') { sh 'npm run lint --if-present' }
                dir('backend') { sh 'npm run typecheck --if-present' }
                dir('frontend') { sh 'npm run typecheck --if-present' }
            }
        }

        stage('unitTests') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh 'npm test --if-present' }
                dir('frontend') { sh 'npm test --if-present' }
            }
        }

        stage('build') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh 'npm run build --if-present' }
                dir('frontend') { sh 'npm run build --if-present' }
            }
        }

        stage('componentList') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh "npx --yes @cyclonedx/cyclonedx-npm --output-file ../component-list-backend-${params.RELEASE}.cdx.json" }
                dir('frontend') { sh "npx --yes @cyclonedx/cyclonedx-npm --output-file ../component-list-frontend-${params.RELEASE}.cdx.json" }
                archiveArtifacts artifacts: 'component-list-*.cdx.json', allowEmptyArchive: true, fingerprint: true
            }
        }

        stage('dependencyAudit') {
            agent { docker { image 'node:22' } }
            steps {
                dir('backend') { sh 'npm audit --audit-level=high' }
                dir('frontend') { sh 'npm audit --audit-level=high' }
            }
        }

        stage('pythonAudit') {
            agent { docker { image 'python:3.12' } }
            steps {
                dir('ai') { sh 'pip install --quiet pip-audit && pip-audit --require-hashes -r requirements.lock' }
            }
        }

        stage('secretsScan') {
            agent { docker { image 'zricethezav/gitleaks:latest'; args '--entrypoint=' } }
            steps {
                sh 'gitleaks detect --source . --no-banner --redact'
            }
        }

        stage('staticAnalysis') {
            agent { docker { image 'semgrep/semgrep:latest'; args '--entrypoint=' } }
            steps {
                sh 'semgrep scan --config auto --severity ERROR --error --metrics=off backend/apps backend/libs frontend/apps frontend/libs ai/apps ai/libs'
            }
        }

        stage('pythonStatic') {
            agent { docker { image 'python:3.12' } }
            steps {
                dir('ai') { sh 'pip install --quiet bandit && bandit -q -r apps libs -ll' }
            }
        }

        stage('imageBuild') {
            agent { label 'docker' }
            steps {
                sh "docker build -f docker/event-worker/Dockerfile -t REGISTRY_HOST/pdf-intelligence/event-worker:${params.RELEASE} backend"
                sh "docker build -f docker/platform-api/Dockerfile -t REGISTRY_HOST/pdf-intelligence/platform-api:${params.RELEASE} backend"
                sh "docker build -f docker/ai-gateway/Dockerfile -t REGISTRY_HOST/pdf-intelligence/ai-gateway:${params.RELEASE} ai"
                sh "docker build -f docker/ai-worker/Dockerfile -t REGISTRY_HOST/pdf-intelligence/ai-worker:${params.RELEASE} ai"
                sh "docker build -f docker/doc-worker/Dockerfile -t REGISTRY_HOST/pdf-intelligence/doc-worker:${params.RELEASE} ai"
                sh "docker build -f docker/pipeline-orchestrator/Dockerfile -t REGISTRY_HOST/pdf-intelligence/pipeline-orchestrator:${params.RELEASE} ai"
                sh "docker build -f docker/search-service/Dockerfile -t REGISTRY_HOST/pdf-intelligence/search-service:${params.RELEASE} ai"
                sh "docker build -f docker/console-web/Dockerfile -t REGISTRY_HOST/pdf-intelligence/console-web:${params.RELEASE} frontend"
            }
        }

        stage('repositoryRules') {
            agent { docker { image 'python:3.12' } }
            steps {
                withCredentials([string(credentialsId: 'repo-readonly-token', variable: 'REPO_TOKEN')]) {
                    sh 'python scripts/check_branch_rules.py'
                }
            }
        }
    }

    post {
        failure { echo 'The pipeline failed: read the first red stage; a failed security stage is a finding and stops the release.' }
    }
}
