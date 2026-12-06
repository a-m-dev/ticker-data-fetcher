### What should happen?

1. Seed database with https://www.sec.gov/files/company_tickers.json company tickers on bootup, check if database already includes it!

2. GET /companies/:ticker/filings paginated list that can be filtered by form type, each filing links to the original document

3. GET /filings/summary, given a set of companies -> return each companies:
   - 3.1. number of filing per form type over 12 months
   - 3.2. the date of it's lates 10-k

### What happens unders the hood?

1. Once system boots up, it fetches tickers list with CIK's and stores it in datbase
   - 1.1. if system already has tickers synced, ignore this step
   - 1.2. if tickers length are different, store the diff

2. Once a user types a ticker
   - 2.1. generate 10 digit CIK by querying ticker table
   - 2.2. check if we already have it in database
     - 2.2.1. if we have it -> return the first 10 records
   - 2.3. if we dont have it:
     - 2.3.1. Mark the company data as processing in data_fetching table
     - 2.3.2. Show user processing company data, a loading state and poll the endpoint in frontend until the worker done it's job
   - 2.4. Meanwhile, let worker instance pick up the message
     - 2.4.1. worker queries sec.gov client and fetch data for the ticker based on CIK
     - 2.4.2. start processing batches of data in background for the company
     - 2.3.4. if there are more filings datasets for the company, offload it to the **back of the queue** by publishing a rabbit mq message per filing batch inside filings array from response (include ticker name as well). WHY? because there might be other tickers awaiting for their first batch of data to be processed. Dont mark data_processing for ticker as done yet! (track number of batches in message body, like curent: 2, total: 4)
     - 2.3.5. if there are no more filing datasets -> mark the processing done
   - 2.5. Once the worker is done processing the (first) batch of data + storing them in database -> the frontend polls the endpoint in intervals. So it might already return result as data gets fed in database for the ticker.

### What is the catch with this design?

1. if the amount if compnay requests that hasn't been indexed gets more, the load on main thread could get bigger since each first request might wait to fetch the data from source at once. We can look into ofloading it to another worker

2. How to sync daily filing updates for the company? should we run a cron job that checks all the companies stored in our database and then makes a request to the sec.gov and finds the diff and stores the diff in database?
