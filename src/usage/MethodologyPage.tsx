import { fmtDay } from './chart';
import { astra, data, source } from './common';
import { UsageHeader } from './UsageHeader';

/** russellday.dev/usage/methodology/: how the /usage estimates are made. */
export default function MethodologyPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <UsageHeader crumb={<>/ <a href="/usage/">AI plan usage</a> / Methodology</>} />
      <main className="u-main" id="main">
        <a className="u-back" href="/usage/">← How far each AI plan goes</a>
        <article className="u-method" aria-labelledby="method-h">
          <h1 id="method-h">Methodology</h1>
          <p>
            Each dot estimates how many average benchmark questions a plan covers if you spend the whole
            allowance on one model at one thinking level. Longer prompts, larger files and more chat history
            can reduce that count. Lines connect thinking levels in order and turn back when a higher level costs less.
            Persistent is the highest level tested for GPT-6.3 Astra.
            The bar chart shows the same estimates on a linear axis; when one model far outruns the rest,
            the axis fits the next model and the taller bars are cut with a slash, labeled with their full count.
          </p>
          <h2>From meter readings to tasks</h2>
          <p>
            Where usage readings are available, the calculation matches changes in the plan’s meter to the
            cost of the tokens used between readings. It includes cached tokens and reasoning output.
            A period counts once the meter rises by at least 10 percentage points without a reset.
          </p>
          <p>
            Divide the adjusted token cost by the percentage points used to get the cost of one point.
            The estimate uses the median across periods, weighted by the size of each change.
            Multiply by 100 and divide by the adjusted cost of a benchmark question to get tasks per limit.
            The range uses the middle 50% of the weighted estimates. Activity missing from the token records
            can make the limit look smaller. Fable’s separate weekly limit is measured another way, described below.
          </p>
          <h2>When API prices differ from plan usage</h2>
          <p>
            GPT-6.3 Astra and GPT-6.2 Astra have identical API token prices.
            To reflect <a href={source(astra.source)?.url}>OpenAI’s Standard rate for Plus and Pro</a>,
            the calculation divides 6.3’s cost by {astra.factor} for both the meter readings and the benchmark.
            Token counts vary by model, so the task ratio can differ from {astra.factor}×.
          </p>
          <p>
            <a href={source('google-plans')?.url}>Google</a> bases Antigravity usage on API cost.
            Where no model-specific rate is available, API cost serves as a proxy.
            A cross-check compares equal changes in the meter when one model accounts for at least 80% of API cost.
            The results vary by workload, so the chart uses published adjustments where available.
          </p>
          <h2>Estimates based on other plans</h2>
          <ul>
            <li><strong>Claude Max</strong> uses <a href={source('claude-max')?.url}>5× Claude Pro</a> for both limits.</li>
            <li>
              <strong>ChatGPT Plus</strong> uses <a href={source('openai-tiers')?.url}>one tenth of ChatGPT Pro 100’s weekly limit</a>.
              For the 5-hour limit, multiply that weekly estimate by the cost of one percentage point on the
              Plus 5-hour meter divided by the cost of one point on its weekly meter.
              This assumes both meters capture the same share of usage. The range excludes that uncertainty.
            </li>
            <li>
              <strong>ChatGPT Pro 500</strong> uses <a href={source('openai-tiers')?.url}>2.5× ChatGPT Pro 200’s weekly limit</a>.
              OpenAI’s Codex lead gives Pro 100, 200 and 500 as 10×, 20× and 50× Plus.
            </li>
            <li>
              <strong>Google AI Ultra</strong> uses <a href={source('google-plans')?.url}>5× or 20× Google AI Pro</a> for both limits,
              depending on the tier.
            </li>
          </ul>
          <p>
            Claude Fable 5.2 has a separate weekly limit on Max and Ultra. Other models also raise that meter,
            so every change between readings, however small, is split between Fable’s token cost and the
            other models’ cost in one least-squares fit, not a weighted median. The range comes from
            resampling whole weeks. The readings cover only a few weeks, so this
            estimate is rougher than its range suggests.
            Its weekly estimate uses the smaller of that limit and <a href={source('claude-fable')?.url}>half the plan’s weekly allowance</a>.
            The Max estimate assumes half the Ultra Fable limit. The 5-hour estimate also respects the weekly cap.
          </p>
          {data.omitted.map((o) => <p key={o.name}>{o.name} is omitted because {o.why}.</p>)}
          <p className="u-credit">
            Intelligence Index v{data.aa.intelligenceIndexVersion} retrieved {fmtDay(data.aa.fetched)}, {data.aa.fetched.slice(0, 4)}.
            Plan prices and terms checked{' '}
            {fmtDay(data.checked)}, {data.checked.slice(0, 4)}.
          </p>
        </article>
      </main>
    </>
  );
}
