# Company filings System

Let's start with what i thought from high level view, then I'll add as we go through the project, I'll try to be short as possible:

Here is a link for [High level design](https://excalidraw.com/#json=0vAvRote_0y9BAW3sDCJO,a4Pl7Z9ddDbFfXXNw_8BKQ)

And here is a flow of what happens once you search for a ticker:
![High level design diagram](./docs/1_Filing_System_HLD.png)

# 1. How to run it?

You need docker to be installed in your computer, then navigate to the root and run:

```bash
docker-compose up -d
```

The `-d` flag starts the container in background.

## What services includes in this project?

1. A proxy layer
2. Filing Service
3. Filing worker
4. Filing database
5. RabbitMQ

Here is what it looks like once everything is running:
![Docker compose up result](./docs/2_compose_up_result.png)

Every thing is availalbe through http://localhost:3000. For convinence you can find postman collection and environment files in `./postman` in this project.

The environment has two variables:

1. `{{base_url}}` -> http://localhost
2. `{{port}}` -> 3000

# 2. What this system does?

1. Once system boots up, it seeds the database ticker table with result of [tickers data](https://www.sec.gov/files/company_tickers.json)

2. Provides `GET /companies/:ticker/filings` endpoint which is paginated and can filter result based on form type. Each entry also includes a full url to the filing.

3. Provides `GET /filings/summary`, accepts a set of company tickers and returns a summary of:
   - Number of filing per form type over 12 months
   - The date of it's lates 10-k

# 3. Did i use Ai?

I used 2 session of asking claude questions to build this:

1. I was a bit confused about SEC api's so i used it to [ask question](https://claude.ai/share/111bdc3b-957a-4637-a8e8-71d46f1b1936) about how to wire things up using provided apis
2. The second [session](https://claude.ai/share/76fb7034-16d8-429d-a84b-7fbd9fd1d516) was just for debugging purpose

I did not vibe coded this project. My intension was to first think and implement what i had in my mind and once we discuss the project, we can talk about where i could have gotton more help from ai.

# What is the catch with this design?

### 1. Prioritizing the `RABBIT_INITIAL_REQ_QUEUE` messages

I use two queues to process the filing data messages (`RABBIT_INITIAL_REQ_QUEUE` and `RABBIT_FOLLOWUP_REQS_QUEUE`), the second queue should have lower priority that first one just to prioritizing processing initial fetch requests for more companies to have at least first batch of data for most of the tickers that is being searched for users

### 2. No indexes in place yet

It would be better to have some index on tickerId for example in filings table since we query filings based on ticker. Currently there are no index in place for any table and my intension was to get it working first

### 3. What can go wrong in system once the load is heavy (**TODO**)

If the amount if filings requests on companies that we havn't processed it's filings data gets more at once, the load on worker could increase, so it would be better if we could measure some metrics (cpu/network/memory usages of worker and service) using load/stress tests and see if it's good idea to add more workers or change the logic to support more load

### 4. Syncing data basedon schedule (**TODO**)

It would be better if I could implemented a workflow for checking the diff of filings data per ticker and could sync the company filings data

# Next steps:

- **[BUG]:** Once a user searches for a ticker for the very first time, as the database is empty of filings data, we return the default processing response, my intension was to implemnet front end as well and do polling in frontend until data becomes ready. But now i think it's could be a bad idea under heavy load. The better idea can be potentially to handle it in backend gracefully such that user gets requested data immediately
- **[BUG]:** This ^ is an obvious issue once we get summary of companies, because we get null for a company that we dont have it's filings data yet. So definitly should be addressed and once a company has no data in our system, the backend should automatically trigger data fetching flow for it!
- **[BUG]:** if a company has it's latest 10-k form 14 months ago, we will not catch it with current query set up in summary. that needs to be addressed
- **[IMPROVMENT]:** better error handling
- **[IMPROVMENT]:** if you ask for page 1000+ for a ticker, response falls back to the "processing data", which should be fixed as next step
- **[IMPROVMENT]:** return strcutured shape for responses using DTO
