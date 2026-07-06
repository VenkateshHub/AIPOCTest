# Jira Stories — pushed to https://vrbollavaram.atlassian.net (project SCRUM)

## SCRUM-13 — As a policy applicant, I want to submit a policy application, so that I can request coverage

Implements: FR-1

```gherkin
Scenario: Create a policy with valid input
  Given the service is running
  When I POST /policies with a valid policyholderName, policyType, and coverageAmount
  Then I receive 201 with the created policy, a unique id, status "pending", and createdAt

Scenario: Reject a policy with an empty policyholderName
  Given the service is running
  When I POST /policies with an empty policyholderName
  Then I receive 400 with a validation error

Scenario: Reject a policy with an invalid policyType
  Given the service is running
  When I POST /policies with a policyType not in [auto, home, life, health]
  Then I receive 400 with a validation error

Scenario: Reject a policy with coverageAmount below the minimum
  Given the service is running
  When I POST /policies with coverageAmount less than 1000
  Then I receive 400 with a validation error

Scenario: Reject a policy with coverageAmount above the maximum
  Given the service is running
  When I POST /policies with coverageAmount greater than 5000000
  Then I receive 400 with a validation error

Scenario: Accept a policy at the minimum coverageAmount boundary
  Given the service is running
  When I POST /policies with coverageAmount exactly 1000
  Then I receive 201 with the created policy

Scenario: Accept a policy at the maximum coverageAmount boundary
  Given the service is running
  When I POST /policies with coverageAmount exactly 5000000
  Then I receive 201 with the created policy
```

## SCRUM-14 — As an underwriter, I want to list policies newest first, so that I can review the newest applications first

Implements: FR-2

```gherkin
Scenario: List returns policies newest first
  Given two policies were created in order A then B
  When I GET /policies
  Then B appears before A

Scenario: List returns an empty array when no policies exist
  Given no policies have been created
  When I GET /policies
  Then I receive 200 with an empty array
```

## SCRUM-15 — As an underwriter, I want to approve or reject a pending policy, so that I can finalize underwriting decisions

Implements: FR-3

```gherkin
Scenario: Approve a pending policy
  Given a policy exists with status "pending"
  When I POST /policies/{id}/approve
  Then I receive 200 and status is "approved"

Scenario: Reject a pending policy
  Given a policy exists with status "pending"
  When I POST /policies/{id}/reject
  Then I receive 200 and status is "rejected"

Scenario: Approve or reject an unknown policy id
  Given no policy with id 99999 exists
  When I POST /policies/99999/approve
  Then I receive 404 with an error

Scenario: Approve a policy that is already approved or rejected
  Given a policy exists with status "approved"
  When I POST /policies/{id}/approve
  Then I receive 409 with an error indicating the policy is already decided
```

## SCRUM-16 — As an operator, I want a health endpoint, so that deploys can be verified

Implements: FR-4

```gherkin
Scenario: Health check responds
  When I GET /health
  Then I receive 200 with { "status": "ok" }
```
