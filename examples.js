// Fictional résumé excerpts and job postings for offline comparison.
const examples = [
  {
    title: "NLP engineer",
    cv: `Support automation · 2023–2025
Built a Python pipeline to label 38,000 support tickets with PyTorch. Reviewed false positives with the billing team and raised recall on refund requests from 71% to 84%.
Packaged the NLP service in Docker and deployed it on Amazon Web Services. Added a weekly report on label drift.`,
    job: `Own ticket routing for a multilingual support desk. Investigate missed escalations with the operations team.
Required: Train natural language processing models in Python with PyTorch. Query annotation history in SQL and ship models in Docker.
Preferred: Run inference on AWS and manage rollouts in Kubernetes.`
  },
  {
    title: "Data analyst",
    cv: `Retail operations analyst · 2 years
Reconciled store returns against online orders with SQL. Built a PowerBI dashboard that flagged duplicate refunds in 18 stores.
Replaced manual Excel extracts with a weekly pandas script. Presented findings to regional managers and documented the reporting calendar.`,
    job: `Help the merchandising team understand why customers return products. Validate weekly revenue figures and investigate changes by region.
Required: Write SQL, maintain Power BI reports and audit Excel workbooks. Explain results using statistics.
Preferred: Automate extracts with Python and support quarterly forecasting.`
  },
  {
    title: "Frontend developer",
    cv: `Checkout team · Web developer
Rebuilt the payment form in React and TypeScript using designs from Figma. Fixed keyboard navigation and added accessible HTML labels.
Reduced the CSS bundle by 28% and added a GitHub Actions check for bundle size. Worked with customer support to reproduce failed payments.`,
    job: `Build a checkout flow for mobile shoppers. Pair with designers to test keyboard access and slow connections.
Required: Write accessible HTML and CSS, build React components in TypeScript and integrate GraphQL queries.
Preferred: Review prototypes in Figma and automate checks with GitHub Actions.`
  },
  {
    title: "Backend developer",
    cv: `Parcel tracking · API developer
Maintained a Java service built with Spring Boot. Added idempotency keys to REST endpoints to stop duplicate delivery notifications.
Tuned Postgres indexes to cut the slowest lookup from 900 ms to 160 ms. Used Redis to cache tracking events and wrote a rollback guide.`,
    job: `Process carrier updates for a delivery network. Design retry behavior and help the on-call team diagnose delays.
Required: Build REST services in Java with Spring Boot, store events in PostgreSQL and consume Kafka messages.
Preferred: Operate Redis caches and package services with Docker.`
  },
  {
    title: "Data engineer",
    cv: `Warehouse migration · Analytics engineer
Moved nightly ETL jobs from shell scripts to Airflow. Wrote Python checks for missing partitions and reconciled totals using SQL.
Backfilled two years of clickstream data with PySpark. Documented schema changes and tested retries on a staging cluster.`,
    job: `Maintain daily inventory feeds for a marketplace. Own freshness alerts and handle late supplier files.
Required: Schedule ETL pipelines with Airflow, transform data in SQL and Python and manage storage on AWS.
Preferred: Use Apache Spark for large backfills and Kafka for streaming updates.`
  },
  {
    title: "Cloud operations engineer",
    cv: `Platform operations · 3 years
Managed 45 Linux instances on AWS with Terraform. Built Docker images and introduced weekly restore drills.
Moved deployments to GitHub Actions and wrote Python scripts to identify idle resources. Reduced monthly compute spend by 14%.`,
    job: `Keep a subscription service available through seasonal traffic peaks. Join incident reviews and test recovery plans.
Required: Administer Linux on AWS, provision infrastructure with Terraform and deploy Docker containers to Kubernetes.
Preferred: Maintain CI/CD workflows in GitHub Actions and automate checks in Python.`
  },
  {
    title: "Product manager",
    cv: `Product management · Billing
Led a redesign of subscription renewals after user research uncovered confusing invoices. Tracked work in Jira across two teams.
Designed an A/B testing plan with analysts and monitored cancellation rates using SQL. Presented the rollout decision to finance.`,
    job: `Own onboarding for small businesses. Decide which experiments to run and explain trade-offs to sales and engineering.
Required: Demonstrate product management, UX research, A/B testing and leadership across teams.
Preferred: Query results in SQL and plan milestones in Jira using Scrum.`
  },
  {
    title: "UX designer",
    cv: `Design intern · Public transport
Ran six rounds of user research with commuters. Prototyped a route planner in Figma and tested it with screen reader users.
Paired with developers to review HTML headings and CSS focus states. Wrote handoff notes for the next design sprint.`,
    job: `Redesign a booking form for first-time passengers. Observe usability sessions and document changes for engineers.
Required: Turn UX research into Figma prototypes and use technical writing to explain interaction states.
Preferred: Read HTML and CSS and track accessibility fixes in Jira.`
  },
  {
    title: "Content strategist",
    cv: `Editorial lead · Education
Built a content marketing calendar for 40 course pages. Used Google Analytics to find pages losing traffic and updated titles for SEO.
Led copywriting workshops for three editors. Compared newsletter signups in Excel and shared a monthly editorial brief.`,
    job: `Plan acquisition campaigns for an online learning platform. Work with instructors to improve course discovery.
Required: Combine content marketing and copywriting with search engine optimization. Report conversions using Google Analytics.
Preferred: Validate landing pages through A/B testing and segment leads in Salesforce.`
  },
  {
    title: "Customer success specialist",
    cv: `Customer service representative · 18 months
Handled 35 account questions per day and kept Salesforce records current. Created a CRM checklist for renewal calls.
Took on mentoring for two new hires. Reviewed repeat complaints in Excel and sent recurring billing issues to product owners.`,
    job: `Guide new accounts through their first month. Own escalations and identify customers at risk of leaving.
Required: Bring customer service experience, clear written communication and experience maintaining CRM records in Salesforce.
Preferred: Summarize trends in Excel and contribute to mentoring and technical writing.`
  },
  {
    title: "Financial analyst",
    cv: `Finance associate · Manufacturing
Owned budgeting for three production lines. Built Excel models for labor costs and improved cash flow forecasting by separating seasonal orders.
Created a Tableau dashboard for plant managers and reconciled supplier invoices at month end.`,
    job: `Support monthly close and explain cost changes to operations. Maintain a rolling twelve-month plan.
Required: Handle budgeting and forecasting in Excel and reconcile transactions with SQL.
Preferred: Build Tableau reports and use Python to automate variance analysis.`
  },
  {
    title: "Technical writer",
    cv: `Developer documentation · Contractor
Produced technical writing samples for a payments API. Verified REST examples using Python and reviewed documentation changes in Git.
Worked with customer service to rewrite the five most frequently misunderstood error messages. Tracked open questions in Jira.`,
    job: `Maintain a developer portal for billing integrations. Reproduce errors and publish migration notes for each release.
Required: Show technical writing experience, review changes in Git and explain REST and GraphQL integrations.
Preferred: Test examples in Python and JavaScript and track revisions in Jira.`
  }
];

if (typeof module !== "undefined") module.exports = examples;
