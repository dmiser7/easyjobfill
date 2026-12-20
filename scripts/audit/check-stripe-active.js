// One-shot audit: takes the DB rows where last_payment_failed_at is set
// and asks Stripe what each subscription's current status is.
//
// Usage (PowerShell):
//   $env:STRIPE_API_KEY = "sk_live_..."
//   node scripts/audit/check-stripe-active.js
//
// Requires Node 18+ for built-in fetch. No npm install needed.
//
// Reports any subscription whose Stripe status is 'active' or 'trialing' —
// those are the ones where the DB thinks payment failed but Stripe disagrees.

const ROWS = [
  ['50291939736', 'sub_1TRZihLIdxfKdmgTQ4VEvyn7', '2026-05-29 16:09:35.277+00'],
  ['8094714936',  'sub_1T5FziLIdxfKdmgTn5nQzPZz', '2026-05-27 02:39:56.715+00'],
  ['43109029572', 'sub_1ShLFWLIdxfKdmgTrhg7PU5z', '2026-05-23 03:24:14.152+00'],
  ['60333171690', 'sub_1SrmwrLIdxfKdmgTiYoiYXDl', '2026-05-20 23:01:23.269+00'],
  ['492557592',   'sub_1T2DxBLIdxfKdmgTtnn6jLvG', '2026-05-18 17:52:04.412+00'],
  ['11220588498', 'sub_1SopmxLIdxfKdmgTtmR1PcFB', '2026-05-12 19:27:13.397+00'],
  ['22468158546', 'sub_1THzS2LIdxfKdmgT45H7t4gL', '2026-05-03 05:37:38.174+00'],
  ['53830316413', 'sub_1T4OlbLIdxfKdmgTlPMJLIQC', '2026-04-24 17:49:44.985+00'],
  ['49402537954', 'sub_1T7FDnLIdxfKdmgTsbUkP8DK', '2026-04-04 14:14:10.666+00'],
  ['21073188483', 'sub_1T2xVoLIdxfKdmgT5VV6xJU9', '2026-03-20 18:31:01.917+00'],
  ['14831496174', 'sub_1SnLepLIdxfKdmgTVIUFmhPk', '2026-03-08 17:03:47.021+00'],
  ['34292920850', 'sub_1SvHqDLIdxfKdmgTQ0gLk0pG', '2026-02-28 15:04:55.079+00'],
  ['6398889400',  'sub_1StuAqLIdxfKdmgTgeNhtIFh', '2026-02-26 19:08:33.529+00'],
  ['68495716773', 'sub_1SsNE0LIdxfKdmgTn6AjFplg', '2026-02-22 13:55:48.815+00'],
  ['39915821556', 'sub_1Sq4CjLIdxfKdmgToLezRG1O', '2026-02-16 05:16:10.193+00'],
  ['1871194405',  'sub_1Skn7HLIdxfKdmgTAOHVgmIE', '2026-02-01 15:53:55.522+00'],
  ['11718338377', 'sub_1RyiTyLIdxfKdmgTfi5D0tJD', '2026-01-22 01:12:39.591+00'],
  ['606255281',   'sub_1SgDuoLIdxfKdmgTHSOGL1WQ', '2026-01-20 01:21:28.795+00'],
  ['43960850674', 'sub_1RvfXOLIdxfKdmgTdQkncGd5', '2026-01-13 15:21:42.707+00'],
  ['59527678503', 'sub_1SSLjqLIdxfKdmgTsoq2LvB8', '2026-01-11 18:53:18.194+00'],
  ['60165846017', 'sub_1SaKp1LIdxfKdmgTaRE1VxxS', '2026-01-03 19:31:35.762+00'],
  ['59999762958', 'sub_1RUrQGLIdxfKdmgTNIsAMjPb', '2025-12-31 16:35:39.38+00'],
  ['25962490134', 'sub_1SUtHyLIdxfKdmgTtrKrrH5e', '2025-12-18 19:07:21.086+00'],
  ['60216971458', 'sub_1SIts5LIdxfKdmgTmE2Y4GxH', '2025-12-16 17:21:00.586+00'],
  ['35581274218', 'sub_1RvjOCLIdxfKdmgTQaaWONid', '2025-12-13 19:29:45.725+00'],
  ['44065597187', 'sub_1RZDs6LIdxfKdmgT82H3CmeX', '2025-12-12 17:23:27.144+00'],
  ['27986968057', 'sub_1SC2VfLIdxfKdmgT5IJgomid', '2025-11-27 19:08:37.695+00'],
  ['9334125018',  'sub_1RFRY2LIdxfKdmgTYtg2zEhV', '2025-11-19 03:55:09.385+00'],
  ['61914453492', 'sub_1S8c6YLIdxfKdmgTwTrA1v4k', '2025-11-18 08:18:54.669+00'],
  ['3062603283',  'sub_1Qi19gLIdxfKdmgTfHwDMdDD', '2025-11-16 23:04:06.737+00'],
  ['62330671076', 'sub_1ROMpsLIdxfKdmgTiUPVD2CD', '2025-11-13 18:44:31.855+00'],
  ['53536898793', 'sub_1SH6mWLIdxfKdmgTDKNcAFLK', '2025-11-11 18:42:36.339+00'],
  ['61131754209', 'sub_1QN6M5LIdxfKdmgTuxwHlTor', '2025-11-09 17:07:15.132+00'],
  ['57614806425', 'sub_1S5KyJLIdxfKdmgTsc8q7CBV', '2025-11-09 07:25:12.484+00'],
  ['43368293471', 'sub_1RX5dALIdxfKdmgTGRjjgO9t', '2025-11-06 20:10:10.586+00'],
  ['58770833189', 'sub_1QdGtdLIdxfKdmgTBPrL3I4d', '2025-11-03 20:51:43.256+00'],
  ['50663398459', 'sub_1SECXZLIdxfKdmgTK2IMsZp3', '2025-11-03 18:16:16.204+00'],
  ['33624875923', 'sub_1SCj6sLIdxfKdmgTPdGdfY6f', '2025-10-29 16:37:20.316+00'],
  ['40471793547', 'sub_1S163ILIdxfKdmgT6f60Igmd', '2025-10-28 14:42:39.375+00'],
  ['49654801660', 'sub_1R4dbaLIdxfKdmgTz3xrjqNJ', '2025-10-20 08:34:45.405+00'],
  ['37631828',    'sub_1RCjEHLIdxfKdmgThKjEO3ru', '2025-10-11 16:12:34.028+00'],
  ['1550019402',  'sub_1S5a9ULIdxfKdmgTkllD4VNz', '2025-10-11 01:41:48.009+00'],
  ['9683265838',  'sub_1RVylxLIdxfKdmgTiOx8PLjN', '2025-10-03 18:38:32.442+00'],
  ['16233647469', 'sub_1RTupELIdxfKdmgTk4y7xtxh', '2025-09-29 02:04:56.228+00'],
  ['8183475262',  'sub_1RSk9nLIdxfKdmgTScuekMTw', '2025-09-25 20:25:16.67+00'],
  ['42548591597', 'sub_1R2hIILIdxfKdmgTqnfr0egQ', '2025-09-15 00:06:29.243+00'],
  ['38916041450', 'sub_1RvfWrLIdxfKdmgTy93pPF4D', '2025-09-13 15:23:41.979+00'],
  ['43587486314', 'sub_1RYSpvLIdxfKdmgTrOXigfrc', '2025-09-10 15:08:29.39+00'],
  ['44696275266', 'sub_1QUBOLLIdxfKdmgTS6JVoNX2', '2025-09-09 19:10:17.383+00'],
  ['10184501104', 'sub_1RMuHeLIdxfKdmgTbWwdghlW', '2025-09-09 18:01:48.259+00'],
  ['15686536592', 'sub_1RtH28LIdxfKdmgT1DTId1l6', '2025-09-07 00:47:13.701+00'],
  ['50113789261', 'sub_1Qyj0nLIdxfKdmgTHzqzusql', '2025-09-04 01:18:35.176+00'],
  ['16697414863', 'sub_1Rr2a4LIdxfKdmgTdMzgpPpD', '2025-08-31 20:57:16.686+00'],
  ['21249383241', 'sub_1RonJDLIdxfKdmgTfboeLuiL', '2025-08-25 16:14:19.043+00'],
  ['27359980085', 'sub_1REgCwLIdxfKdmgTqxdYTleC', '2025-08-17 01:22:53.246+00'],
  ['22465130394', 'sub_1ROPAZLIdxfKdmgT5vqHQ4KU', '2025-08-13 21:13:04.525+00'],
  ['47741783792', 'sub_1RhtuzLIdxfKdmgTPYVQ5AEL', '2025-08-06 15:52:27.229+00'],
  ['34999711573', 'sub_1Rhjv8LIdxfKdmgTsFtDeudJ', '2025-08-06 05:12:54.558+00'],
  ['21656450969', 'sub_1R8q12LIdxfKdmgTEbqyhVUa', '2025-07-31 22:39:10.951+00'],
  ['22280438436', 'sub_1ReLCNLIdxfKdmgTSKCnxE3a', '2025-07-26 20:12:29.307+00'],
  ['30419445494', 'sub_1RSIqlLIdxfKdmgTQblJp33z', '2025-07-24 15:16:14.64+00'],
  ['24167067770', 'sub_1R59KsLIdxfKdmgTamQFAHHV', '2025-07-21 18:28:05.574+00'],
  ['22912493717', 'sub_1RQX5XLIdxfKdmgTWRJK0Y2R', '2025-07-19 18:04:26.693+00'],
  ['30214071486', 'sub_1RFJrgLIdxfKdmgTSdD5Apde', '2025-07-18 19:43:02.93+00'],
  ['8623041576',  'sub_1QXE9cLIdxfKdmgTA96Spnwx', '2025-07-18 04:43:51.753+00'],
  ['2720815941',  'sub_1R2UanLIdxfKdmgTJIzDxQl4', '2025-07-14 10:33:11.369+00'],
  ['40412081481', 'sub_1Qz4xALIdxfKdmgTFmhV8iMd', '2025-07-05 00:33:45.09+00'],
  ['31682672638', 'sub_1RVQ00LIdxfKdmgTSm0tafKN', '2025-07-02 05:32:54.875+00'],
  ['6225476280',  'sub_1RJfqlLIdxfKdmgTzWKHL5wP', '2025-06-30 20:02:50.123+00'],
  ['37555738225', 'sub_1RUW5CLIdxfKdmgTU6pw5fkA', '2025-06-30 17:47:46.699+00'],
  ['46714102605', 'sub_1RJXSyLIdxfKdmgTwhR3taXg', '2025-06-30 11:03:27.049+00'],
  ['23146378165', 'sub_1R6j5rLIdxfKdmgTQWeKIrxA', '2025-06-26 02:50:39.537+00'],
  ['24480856118', 'sub_1RHlS1LIdxfKdmgTnLn3sNQm', '2025-06-25 13:35:36.122+00'],
  ['12023452780', 'sub_1R4WPxLIdxfKdmgTikfqdCkh', '2025-06-20 00:54:43.437+00'],
  ['12398690938', 'sub_1RFJKILIdxfKdmgTDcmOhmqI', '2025-06-18 19:08:56.464+00'],
  ['51654653795', 'sub_1REvykLIdxfKdmgTbS0jVJdk', '2025-06-17 18:12:56.781+00'],
  ['31874948782', 'sub_1RPTaMLIdxfKdmgT77NkcvCj', '2025-06-16 20:09:04+00'],
  ['34984252760', 'sub_1QgowALIdxfKdmgTqiIrwJ0g', '2025-06-13 15:50:47.379+00'],
  ['24163966517', 'sub_1RO9k9LIdxfKdmgT5KMORA12', '2025-06-13 04:44:36.022+00'],
  ['6633405376',  'sub_1QTIW4LIdxfKdmgTEGvS6dfO', '2025-06-09 17:10:20.846+00'],
  ['245213845',   'sub_1QdGemLIdxfKdmgTDlZOv31n', '2025-06-03 20:37:15.286+00'],
  ['11312904438', 'sub_1R8qTZLIdxfKdmgTitAN0Xf9', '2025-05-31 23:07:32.208+00'],
  ['49373259054', 'sub_1R6LzkLIdxfKdmgTDzT8Ikj5', '2025-05-25 02:10:29.441+00'],
  ['43619889029', 'sub_1RExV4LIdxfKdmgTugFwCB5U', '2025-05-17 19:50:42.688+00'],
  ['60541523641', 'sub_1REt2RLIdxfKdmgTt24dHMNk', '2025-05-17 15:04:59.493+00'],
  ['38777693687', 'sub_1REhANLIdxfKdmgTbZzjIeoS', '2025-05-17 02:23:59.244+00'],
  ['2032007026',  'sub_1RECh3LIdxfKdmgTeqbcQNnZ', '2025-05-15 17:52:08.204+00'],
  ['29741317590', 'sub_1RDz1YLIdxfKdmgTj5MdTqzG', '2025-05-15 03:15:43.751+00'],
  ['21813731822', 'sub_1RCNNJLIdxfKdmgTDmhSHeHy', '2025-05-10 16:51:37.835+00'],
  ['16720149765', 'sub_1RC24YLIdxfKdmgTVLx21fZV', '2025-05-09 18:07:11.408+00'],
  ['22199654675', 'sub_1R0ZF0LIdxfKdmgThrPP0lXK', '2025-05-09 03:06:39.305+00'],
  ['66217810379', 'sub_1R9pcHLIdxfKdmgTe2XDHKvA', '2025-05-03 16:25:20.801+00'],
  ['5747248409',  'sub_1R9YVyLIdxfKdmgT8q5GHDfv', '2025-05-02 22:09:28.898+00'],
  ['32875902150', 'sub_1R9XbCLIdxfKdmgT8UCxtvLT', '2025-05-02 21:10:58.077+00'],
  ['58797420159', 'sub_1R7iiBLIdxfKdmgTB5hLMKw3', '2025-04-28 20:37:40.393+00'],
  ['21632544151', 'sub_1R6eaaLIdxfKdmgTqmglHmqG', '2025-04-25 22:01:58.143+00'],
  ['7998646851',  'sub_1QNegkLIdxfKdmgTYXqCoGj0', '2025-04-21 19:02:08.157+00'],
  ['11645799618', 'sub_1R4lvCLIdxfKdmgTQCYjQKAP', '2025-04-20 17:27:52.686+00'],
  ['25267277738', 'sub_1R46nZLIdxfKdmgTWwo94m5h', '2025-04-18 21:32:53.715+00'],
  ['47958253373', 'sub_1R3mRQLIdxfKdmgTyuPrph7F', '2025-04-17 23:48:59.863+00'],
  ['40102991203', 'sub_1R2J7bLIdxfKdmgTP3M8izUx', '2025-04-13 22:19:06.349+00'],
  ['32874532374', 'sub_1Qej2FLIdxfKdmgTnvEM4Om8', '2025-04-07 21:07:31.27+00'],
  ['49844754090', 'sub_1QylZoLIdxfKdmgTA0lL3r4z', '2025-04-04 03:53:01.578+00'],
  ['37680228738', 'sub_1Qx9FyLIdxfKdmgTuX991YXW', '2025-03-27 16:45:54.884+00'],
  ['64055548313', 'sub_1QwaUwLIdxfKdmgTBYqmTSZo', '2025-03-26 03:38:38.121+00'],
  ['18912900666', 'sub_1QwMZkLIdxfKdmgTmqsz6IUm', '2025-03-25 12:47:02.385+00'],
  ['30162565964', 'sub_1Qw6r8LIdxfKdmgTgGy113I4', '2025-03-24 19:58:57.908+00'],
  ['43067989502', 'sub_1Qsj8ULIdxfKdmgTOJDDG9Bu', '2025-03-15 12:03:53.491+00'],
  ['33657258369', 'sub_1QnoatLIdxfKdmgTWH5LhNsr', '2025-03-01 22:53:05.169+00'],
  ['41897557329', 'sub_1QmNfCLIdxfKdmgToMHxnTy8', '2025-03-01 00:44:50.17+00'],
  ['10476756982', 'sub_1QasVoLIdxfKdmgTlKA4Q0cE', '2025-02-28 06:26:25.841+00'],
  ['15525421723', 'sub_1QkxFmLIdxfKdmgT18TGVx2Y', '2025-02-25 01:30:28.058+00'],
  ['43122247330', 'sub_1QkDEuLIdxfKdmgTlblDckKu', '2025-02-23 00:22:44.237+00'],
  ['44188912729', 'sub_1QheOHLIdxfKdmgTObKUZQNF', '2025-02-15 22:45:47.52+00'],
  ['15353711607', 'sub_1QhEj9LIdxfKdmgTRHGYWQhJ', '2025-02-14 19:21:36.697+00'],
  ['44723603087', 'sub_1QfSNELIdxfKdmgT8UzzLlJc', '2025-02-09 21:32:31.747+00'],
  ['27655302599', 'sub_1QajdbLIdxfKdmgTLVqA8AXk', '2025-01-27 20:57:20.874+00'],
  ['44590085985', 'sub_1QVy1tLIdxfKdmgThvGn0eqc', '2025-01-14 17:18:43.347+00'],
  ['9312652737',  'sub_1Q88bQLIdxfKdmgTGAiGuOMA', '2025-01-09 17:17:52.22+00'],
];

const STRIPE_KEY = process.env.STRIPE_API_KEY;
if (!STRIPE_KEY) {
  console.error('ERROR: set STRIPE_API_KEY before running.');
  console.error('  PowerShell:  $env:STRIPE_API_KEY = "sk_live_..."');
  console.error('  bash:        export STRIPE_API_KEY=sk_live_...');
  process.exit(1);
}

const DELAY_MS = 50; // ~20 req/sec, well under Stripe's 100/sec read limit
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchSubscription(subId) {
  const res = await fetch(`https://api.stripe.com/v1/subscriptions/${subId}`, {
    headers: { Authorization: `Bearer ${STRIPE_KEY}` },
  });
  if (res.status === 404) return { status: 'not_found_in_stripe' };
  if (!res.ok) {
    const body = await res.text();
    return { status: `http_${res.status}`, error: body.slice(0, 200) };
  }
  const json = await res.json();
  return {
    status: json.status,
    cancel_at_period_end: json.cancel_at_period_end,
    current_period_end: json.current_period_end,
  };
}

(async () => {
  const results = [];
  const counts = {};

  console.log(`Checking ${ROWS.length} subscriptions against Stripe...\n`);

  for (let i = 0; i < ROWS.length; i++) {
    const [userId, subId, failedAt] = ROWS[i];
    let r;
    try {
      r = await fetchSubscription(subId);
    } catch (e) {
      r = { status: 'fetch_error', error: e.message };
    }
    counts[r.status] = (counts[r.status] || 0) + 1;
    results.push({ userId, subId, failedAt, ...r });

    const flag =
      r.status === 'active' || r.status === 'trialing' ? ' <-- ACTIVE IN STRIPE' : '';
    process.stdout.write(
      `[${String(i + 1).padStart(3)}/${ROWS.length}] ${subId}  user ${userId.padEnd(12)}  -> ${r.status}${flag}\n`,
    );

    if (i < ROWS.length - 1) await sleep(DELAY_MS);
  }

  console.log('\n--- Summary by Stripe status ---');
  for (const [s, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${s.padEnd(28)} ${n}`);
  }

  const mismatches = results.filter(
    (r) => r.status === 'active' || r.status === 'trialing',
  );
  console.log(`\n--- DB says payment_failed, Stripe says active/trialing (${mismatches.length}) ---`);
  if (mismatches.length === 0) {
    console.log('  none');
  } else {
    console.log(
      '  user_recruiter_id     stripe_subscription_id              cancel_at_period_end   last_payment_failed_at',
    );
    for (const m of mismatches) {
      console.log(
        `  ${m.userId.padEnd(21)} ${m.subId.padEnd(35)} ${String(m.cancel_at_period_end).padEnd(22)} ${m.failedAt}`,
      );
    }
  }
})();
