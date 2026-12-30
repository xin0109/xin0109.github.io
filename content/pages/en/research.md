---
title: Research
description: Research and data analysis by Xin Ni in corporate finance and financial reporting, including debt maturity disclosures and datasets built from company filings.
---
My interests are corporate finance and financial reporting: what companies disclose, and what readers can do with it.

## In progress
### Since Mar 2026 | Debt maturity disclosures and corporate investment | Independent project {#debt-maturity}
US companies report how much long-term debt falls due in each of the next five years. Measures of refinancing risk often use only the first of those years. This project asks whether the second year says anything more about how much a company goes on to invest.

The data are the debt maturity figures that companies tag in their SEC filings, matched back to the original annual reports. Checking the figures against the footnotes turned up a few that were [wrong by a factor of 1,000](/writing/thousandfold-error/).

The core research is my own independent work; AI tools only assisted. It is still an early draft that I am checking and rewriting, so there is no PDF here yet.

### Since Nov 2026 | Corporate governance and internal audit | Research assistant, part-time {#ra}
I work for a university academic, building and analysing the project's dataset from the filings of Chinese listed companies. Part of the job is working out which research questions the data can answer. The project is unpublished, so I describe the work below and leave out the data and findings.

## Data analysis {#data}
What I do as a research assistant, from filing to dataset.
### Collect | A crawler for company filings
A Python program searches CNINFO, the official disclosure site for Chinese listed companies, first by title and then by full text. It logs every search, so a run can be stopped, resumed and repeated.
### Extract | From PDF to table
Text rules turn each filing into variables. Every row keeps the original wording and a link to its source, so any figure can be traced back.
### Clean | One event, one record
Companies repeat and correct their own announcements. I remove duplicates, merge notices of the same event and repair stock codes that have lost their leading zeros.
### Check | Samples against the originals
I draw samples across years and compare them with the filings by hand. When a field is wrong I look for the cause, then count how many other records it affects.
### Analyse | What the data can support
I measure coverage for every variable, by year and by market. "Not disclosed" and "not extracted" are kept apart, because only the first says something about the company. New variables are coded on a small sample first, to see whether they can be identified at all.
### Compare | How earlier studies did it
For English and Chinese papers, I record how each one measures its variables and deals with endogeneity.

## Finished
### 2023 | Medco Health's acquisition of Accredo Health | Undergraduate dissertation, Manchester {#medco}
An event study of how the stock market received the deal. Over five days around the announcement, the target's shares returned about 40% more than a market model predicts. The acquirer's reaction was not statistically different from zero. I then followed the acquirer for three years using monthly returns and the Fama-French three-factor model.

## Methods
I work in Python (pandas and statsmodels) and Stata, with data from SEC EDGAR, XBRL tags and CNINFO, matched to the original documents. In my own projects I have used panel regressions with fixed effects and clustered standard errors, event studies and factor models.
