---
title: A $753 billion repayment that never existed
date: 2026-12-30
description: Three annual reports state their debt correctly in print and 1,000 times too large in the data that researchers download.
---
According to the machine-readable data in its 2020 annual report, Abbott Laboratories had $753 billion of long-term debt falling due in 2022. Abbott's total assets at the time were $72.5 billion.

The printed report is fine. Its debt note lists repayments of "$7 million in 2021, $753 million in 2022, $2.4 billion in 2023" and so on. The mistake is only in the data underneath, which is what you get if you download the figures from the SEC.

## Where the zeros come from

US companies file reports in which each number carries a hidden tag. The tag says what the number is and how to scale it. This is Abbott's figure for 2022, shortened:

```
$<ix:nonFraction name="...PrincipalInYearTwo" scale="9">753</ix:nonFraction> million in 2022
```

`scale="9"` means "multiply by a billion". The sentence switches from millions to billions halfway through, and all six amounts in it are tagged as billions. That is right for the last four and wrong for the first two.

The same thing happened in at least two other reports:

| Company and fiscal year | Due in year two, printed | As tagged | Total assets |
| --- | ---: | ---: | ---: |
| [Abbott, 2020](https://www.sec.gov/Archives/edgar/data/1800/000110465921025751/abt-20201231x10k.htm) | $753 million | $753 billion | $72.5 billion |
| [Vertex, Inc., 2022](https://www.sec.gov/Archives/edgar/data/1806837/000155837023003469/verx-20221231x10k.htm) | $2.5 million | $2.5 billion | $719 million |
| [EVERTEC, 2023](https://www.sec.gov/Archives/edgar/data/1559865/000155986524000008/evtc-20231231.htm) | $23.9 million | $23.9 billion | $2.1 billion |

Vertex and EVERTEC print their tables in thousands, but the debt figures are tagged as if they were in millions. Both companies tag total assets correctly in the same report.

## How I found them

I was working with 1,798 company-years of this data for [a project on debt maturity](/research/#debt-maturity). I flagged every case in which the debt due in either of the next two years was larger than the company's total assets. Seven came up. Four matched the printed report: those companies really did owe a lot compared with what they owned. The other three were the ones in the table.

I also checked ten reports picked at random, and all ten matched. Ten is too few to say how common the error is. My test would also miss a thousandfold error at a company with very little debt.

## Why three rows matter

Three rows out of 1,798 sounds harmless. In my data they account for 94% of all the variation in debt due in the second year. Any average or regression that uses the raw figures is mostly describing three tagging mistakes.

## What I do now

1. Compare each amount with something it cannot sensibly exceed. Total assets works for debt.
2. Compare it with the same company's report a year earlier or later. Vertex tagged the same line correctly the next year.
3. Open the original report before changing anything, correct only the cells that are wrong, and keep a list of them.

The core work on this project is my own; AI tools only assisted. The figures above were checked against the three original reports.
