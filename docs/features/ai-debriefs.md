# AI race debriefs

## What visitors see

A short AI recap and up to three highlights appear on an eligible completed Grand Prix. Each highlight links to evidence visible on the race page. A position-gain highlight can jump to the classification row and a strategy highlight can open the appropriate stint or pit-stop view.

A race is eligible when it has a usable published classification. Older races can receive a results-based recap about the finish, starting grid, or retirements where recorded. Add strategy or race-control discussion only when the underlying race data supports it. While publication is pending, visitors can keep using the race page.

## Generation and publication

- A server-side worker checks every 30 minutes for newly published current-season results. It prioritizes new current-season races, then backfills older eligible races newest first. The default historical publishing limit is five debriefs per day.
- The race module supplies structured facts and stable evidence IDs. The worker sends the compact fact set to the OpenAI Responses API and asks for a short summary and structured highlights.
- Validate the output shape and confirm that every evidence ID belongs to the race. Render exact figures from the stored race data. A malformed response, refusal, or provider error must leave the race page usable.
- Store the facts, job progress, and published debriefs in persistent SQLite. A restart resumes the backlog using saved progress. Repeated visits read the saved recap through `GET /api/v1/races/:year/:round/debrief`.
- Keep OpenAI credentials on the server. Visitor requests never trigger a paid model call.

[OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses)

## Acceptance checks

- Newly published results make the race eligible automatically. Current-season work is picked up before the historical backlog.
- The historical limit survives a restart. Completed jobs are reused.
- Every published highlight opens its matching evidence. Invalid or foreign evidence IDs prevent publication.
- A model timeout or temporary provider outage leaves the result page usable and the job recoverable.
