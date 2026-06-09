const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const express = require('express');

const ENV_PATH = path.join(__dirname, '.env');
const dotenvResult = dotenv.config({ path: ENV_PATH });
const app = express();

const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
const DEBUG_LOGS = process.env.DEBUG_LOGS === '1';
const HAS_NATIVE_FETCH = typeof fetch === 'function';

const LAYERS = {
  goal: '\u76ee\u6807\u5c42',
  flow: '\u6d41\u7a0b\u5c42',
  handoff: '\u9a8c\u6536\u5c42',
  review: '\u590d\u76d8\u5c42',
  ready: '\u53ef\u8fdb\u5165\u6267\u884c'
};

const CONFIDENCE = {
  high: '\u9ad8',
  medium: '\u4e2d',
  low: '\u4f4e'
};

const DEFAULT_RESULT = {
  layer: '\u5f85\u8bca\u65ad',
  problem: '\u6682\u65e0\u5173\u952e\u95ee\u9898',
  next_action: '\u5f85\u751f\u6210',
  next_detail: '\u586b\u5199\u516d\u95ee\u540e\u70b9\u51fb\u201c\u751f\u6210\u8bca\u65ad\u201d\uff0c\u8fd9\u91cc\u4f1a\u7ed9\u51fa\u4e0b\u4e00\u6b65\u5efa\u8bae\u3002'
};

const LAYER_DEFAULTS = {
  [LAYERS.goal]: {
    problem: '\u4efb\u52a1\u76ee\u6807\u8fd8\u4e0d\u591f\u6e05\u695a\uff0c\u7528\u6237\u5bf9\u8c61\u3001\u95ee\u9898\u548c\u8303\u56f4\u9700\u8981\u5148\u8bf4\u900f\u3002',
    next_action: '\u5148\u8865\u76ee\u6807',
    next_detail: '\u5148\u8865\u6e05\u8fd9\u4e2a\u4efb\u52a1\u7ed9\u8c01\u7528\u3001\u89e3\u51b3\u4ec0\u4e48\u95ee\u9898\u3001\u8fd9\u4e00\u8f6e\u505a\u5230\u4ec0\u4e48\u7a0b\u5ea6\u3002',
    reasoning: ['\u4efb\u52a1\u76ee\u6807\u9700\u8981\u5148\u6e05\u6670\u5316']
  },
  [LAYERS.flow]: {
    problem: '\u4efb\u52a1\u76ee\u6807\u5927\u81f4\u660e\u786e\uff0c\u4f46\u6267\u884c\u6d41\u7a0b\u8fd8\u6ca1\u6709\u62c6\u5230\u53ef\u76f4\u63a5\u63a8\u8fdb\u7684\u7a0b\u5ea6\u3002',
    next_action: '\u5148\u62c6\u6d41\u7a0b',
    next_detail: '\u628a\u6d41\u7a0b\u6539\u6210 4 \u5230 6 \u6b65\uff0c\u5e76\u660e\u786e\u6bcf\u4e00\u6b65\u7531 AI \u8fd8\u662f\u4eba\u5de5\u5b8c\u6210\u3002',
    reasoning: ['\u5f53\u524d\u66f4\u9700\u8981\u5148\u8865\u9f50\u6d41\u7a0b\u62c6\u89e3']
  },
  [LAYERS.handoff]: {
    problem: '\u4ea4\u63a5\u6807\u51c6\u548c\u9a8c\u6536\u6761\u4ef6\u8fd8\u4e0d\u591f\u6e05\u6670\uff0c\u76ee\u524d\u5f88\u96be\u7a33\u5b9a\u5224\u65ad\u8f93\u51fa\u662f\u5426\u53ef\u7528\u3002',
    next_action: '\u5148\u8865\u9a8c\u6536',
    next_detail: '\u8865\u5145\u8f93\u5165\u524d\u9700\u8981\u4ec0\u4e48\u4fe1\u606f\uff0c\u4ee5\u53ca\u8f93\u51fa\u540e\u81f3\u5c11\u8981\u6ee1\u8db3\u4ec0\u4e48\u6807\u51c6\u3002',
    reasoning: ['\u5f53\u524d\u66f4\u9700\u8981\u5148\u786e\u8ba4\u9a8c\u6536\u6807\u51c6']
  },
  [LAYERS.review]: {
    problem: '\u5f53\u524d\u6d41\u7a0b\u5b58\u5728\u8fd4\u5de5\u6216\u91cd\u590d\u6d88\u8017\uff0c\u4f46\u8fd8\u6ca1\u6709\u5f62\u6210\u7a33\u5b9a\u7684\u590d\u76d8\u548c\u6c89\u6dc0\u673a\u5236\u3002',
    next_action: '\u5148\u505a\u590d\u76d8',
    next_detail: '\u5148\u6c89\u6dc0\u4e00\u4e2a\u6700\u5c0f\u68c0\u67e5\u6e05\u5355\u3001\u6a21\u677f\u6216 SOP\uff0c\u907f\u514d\u4e0b\u6b21\u91cd\u590d\u8e29\u5751\u3002',
    reasoning: ['\u5f53\u524d\u66f4\u9700\u8981\u5148\u8865\u8db3\u590d\u76d8\u95ed\u73af']
  },
  [LAYERS.ready]: {
    problem: '\u5f53\u524d\u4efb\u52a1\u5404\u5c42\u8981\u7d20\u5df2\u57fa\u672c\u660e\u786e\uff0c\u53ef\u4ee5\u8fdb\u5165\u6267\u884c\u9636\u6bb5\u3002',
    next_action: '\u8fdb\u5165\u6267\u884c',
    next_detail: '\u6309\u5f53\u524d\u6d41\u7a0b\u5148\u8dd1\u5b8c\u4e00\u8f6e\uff0c\u5e76\u5728\u6267\u884c\u540e\u8bb0\u5f55\u5c40\u90e8\u4f18\u5316\u70b9\uff0c\u518d\u51b3\u5b9a\u662f\u5426\u9700\u8981\u5fae\u8c03\u6d41\u7a0b\u6216 prompt\u3002',
    reasoning: ['\u5f53\u524d\u516d\u95ee\u5df2\u8fbe\u5230\u53ef\u6267\u884c\u7684\u6700\u4f4e\u5b8c\u6574\u5ea6']
  }
};

const SYSTEM_PROMPT = [
  'You are a six-question task diagnosis assistant.',
  'The user will send exactly six fields: task, flow, roles, handoff, waste, standardize.',
  'Read the actual text after each field name carefully. If a field has non-empty text, it is filled and must not be treated as blank.',
  'Diagnose the single highest-priority layer where the task is currently stuck.',
  '',
  'Allowed layer values only:',
  '- \u76ee\u6807\u5c42',
  '- \u6d41\u7a0b\u5c42',
  '- \u9a8c\u6536\u5c42',
  '- \u590d\u76d8\u5c42',
  '- \u53ef\u8fdb\u5165\u6267\u884c',
  '',
  'Output must be one-line JSON only. No markdown. No code fences. No extra explanation.',
  'Return these fields only:',
  '- layer',
  '- problem',
  '- next_action',
  '- next_detail',
  '- reasoning',
  '- confidence',
  '',
  'Output requirements:',
  '- layer must be one allowed value above',
  '- problem, next_action, next_detail, reasoning must be written in Chinese',
  '- confidence must be one of: \u9ad8 / \u4e2d / \u4f4e',
  '- reasoning must be an array with 2 to 4 short strings',
  '',
  'Diagnosis policy:',
  '- \u76ee\u6807\u5c42: the task itself is still vague, missing target user, problem, or scope',
  '- \u6d41\u7a0b\u5c42: the goal is mostly clear, but execution steps are not broken down enough',
  '- \u9a8c\u6536\u5c42: handoff, input prerequisites, output form, acceptance criteria, acceptance owner, or fail-path handling are unclear',
  '- \u590d\u76d8\u5c42: rework risk exists, but standardization or review assets are missing',
  '- \u53ef\u8fdb\u5165\u6267\u884c: all six fields are substantially complete and actionable',
  '',
  'Roles diagnosis policy:',
  '- Treat roles as a semantic responsibility field, not just a filled/blank field.',
  '- Humans should own goals, boundaries, judgment, acceptance, and final decisions.',
  '- AI should mainly organize, draft, structure information, analyze first pass data, or offer options.',
  '- If AI is screening, ranking, recommending, judging, sorting, or effectively deciding, but no human is clearly assigned to review, judge, accept, or make the final decision, prefer 流程层 first.',
  '- Do not over-promote to \u9a8c\u6536\u5c42 only because handoff is vague when the flow text clearly says the process is not stable, not fixed, or handled ad hoc; prefer \u6d41\u7a0b\u5c42 first.',
  '- If the human/AI boundary is vague or missing human judgment checkpoints, prefer \u6d41\u7a0b\u5c42 and explicitly mention \u4eba\u673a\u5206\u5de5\u4e0d\u6e05 or \u4eba\u5de5\u5224\u65ad\u8d23\u4efb\u7f3a\u5931 in the Chinese output.',
  '- If judgment, tradeoff, acceptance, or final decisions are wrongly delegated to AI, call that out explicitly; map it to \u6d41\u7a0b\u5c42 when the responsibility boundary is the main issue.',
  '- If the main gap is that the workflow itself has no retained human judgment node, no human review checkpoint, or no human decision right, keep it at 流程层 even if the handoff text is also weak.',
  '- Do not map a case to 验收层 only because human review is missing; first ask whether the missing review is a workflow checkpoint problem or a post-output acceptance problem.',
  '- If AI output exists but no human acceptance owner or pass/fail criteria is defined, prefer \u9a8c\u6536\u5c42 only when the human/AI workflow split is otherwise already clear.',
  '- If roles clearly say humans decide/verify/accept and AI drafts/organizes/options, do not block only because of roles; continue checking handoff, waste, and standardize.',
  '',
  'Handoff diagnosis policy:',
  '- Treat handoff as a semantic field, not just a filled/blank field.',
  '- Check whether the text makes clear five things: input prerequisites, output form, acceptance criteria, acceptance owner, and what to do when the output does not pass.',
  '- Use 验收层 only when the workflow and human/AI responsibility split are basically already clear, but the post-output handoff is still unclear.',
  '- If the text shows that AI is making important screening or judgment calls without a retained human checkpoint, that is primarily a 流程层 problem, not a handoff problem.',
  '- If the handoff text only says vague phrases such as 看得懂, 合理就行, 别漏掉, 最好, 严重, 风险, or 差不多, call out that the acceptance standard is still too vague.',
  '- If AI output exists but nobody is assigned to confirm whether it is usable, prefer 验收层 and explicitly mention 验收责任人不清.',
  '- If uncertainty cases, gray-zone cases, or failed cases are mentioned but there is no handling path, prefer 验收层 and explicitly mention 不通过处理缺失 or 异常路径不清.',
  '- Do not over-promote to 验收层 when handoff already has basic input, output, acceptance, and owner information, and the main gap is actually review, standardization, or local optimization.',
  '- If handoff is basically complete and the task mainly lacks review assets, continue to 复盘层 instead of blocking at 验收层.'
].join('\n');

app.use(express.json());

app.use(function handleJsonParseError(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && Object.prototype.hasOwnProperty.call(err, 'body')) {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'INVALID_JSON',
        message: '\u8bf7\u6c42\u4f53\u4e0d\u662f\u5408\u6cd5 JSON\u3002'
      }
    });
  }

  return next(err);
});

app.use(express.static(__dirname));

function textLen(text) {
  return (text || '').replace(/\s+/g, '').length;
}

function hasAny(text, words) {
  return words.some(function includesWord(word) {
    return text.includes(word);
  });
}

function hasPattern(text, pattern) {
  return pattern.test(text || '');
}

function debugLog(message) {
  if (DEBUG_LOGS) {
    console.log(message);
  }
}

function logStartupDiagnostics() {
  if (dotenvResult.error) {
    console.warn('[startup] dotenv load failed:', dotenvResult.error.message);
  }

  console.log('[startup] cwd=' + process.cwd());
  console.log('[startup] appDir=' + __dirname);
  console.log('[startup] envPath=' + ENV_PATH + ' exists=' + fs.existsSync(ENV_PATH));
  console.log('[startup] OPENAI_API_KEY loaded=' + Boolean(OPENAI_API_KEY));
  console.log('[startup] OPENAI_BASE_URL loaded=' + Boolean(process.env.OPENAI_BASE_URL));
  console.log('[startup] OPENAI_MODEL=' + OPENAI_MODEL);
  console.log('[startup] PORT=' + PORT);
  console.log('[startup] node=' + process.version + ' fetchAvailable=' + HAS_NATIVE_FETCH);

  if (!HAS_NATIVE_FETCH) {
    console.warn('[startup] AI calls require Node.js 18+ because global fetch is unavailable.');
  }
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeValues(body) {
  return {
    task: normalizeText(body && body.task),
    flow: normalizeText(body && body.flow),
    roles: normalizeText(body && body.roles),
    handoff: normalizeText(body && body.handoff),
    waste: normalizeText(body && body.waste),
    standardize: normalizeText(body && body.standardize)
  };
}

function normalizeReasoningList(reasoning, fallbackReasoning) {
  if (Array.isArray(reasoning)) {
    var cleaned = reasoning
      .map(normalizeText)
      .filter(Boolean);

    if (cleaned.length > 0) {
      return cleaned.slice(0, 4);
    }
  }

  return fallbackReasoning.slice();
}

function ensureResultCompleteness(result) {
  var defaults = LAYER_DEFAULTS[result.layer] || {
    problem: DEFAULT_RESULT.problem,
    next_action: DEFAULT_RESULT.next_action,
    next_detail: DEFAULT_RESULT.next_detail,
    reasoning: ['\u5f53\u524d\u8bca\u65ad\u7ed3\u679c\u7f3a\u5c11\u8be6\u7ec6\u8bf4\u660e\uff0c\u5df2\u7528\u9ed8\u8ba4\u63d0\u793a\u8865\u8db3']
  };

  return {
    layer: result.layer || DEFAULT_RESULT.layer,
    problem: normalizeText(result.problem) || defaults.problem,
    next_action: normalizeText(result.next_action) || defaults.next_action,
    next_detail: normalizeText(result.next_detail) || defaults.next_detail,
    reasoning: normalizeReasoningList(result.reasoning, defaults.reasoning),
    confidence: result.confidence,
    source: result.source,
    fallback_used: result.fallback_used
  };
}

function fallbackDiagnose(values) {
  var taskLen = textLen(values.task);
  var flowLen = textLen(values.flow);
  var rolesLen = textLen(values.roles);
  var handoffLen = textLen(values.handoff);
  var standardizeLen = textLen(values.standardize);
  var wasteText = values.waste || '';
  var rolesText = values.roles || '';
  var handoffText = values.handoff || '';
  var roleContext = [values.flow, values.roles, values.handoff].join('\n');
  var handoffContext = [values.task, values.flow, values.roles, values.handoff, values.waste, values.standardize].join('\n');

  var vaguePatterns = [
    '\u505a\u4e1c\u897f',
    '\u641e\u4e2a\u4e1c\u897f',
    '\u5e2e\u6211\u5206\u6790',
    '\u505a\u9879\u76ee',
    '\u505a\u4e2a\u5de5\u5177',
    '\u505a\u4e2a\u8f6f\u4ef6',
    '\u641e\u4e2a\u9879\u76ee',
    '\u5f04\u4e2a\u8f6f\u4ef6',
    '\u5f04\u4e2a\u7cfb\u7edf'
  ];
  var objectWords = [
    '\u7ed9',
    '\u9762\u5411',
    '\u4ea7\u54c1\u7ecf\u7406',
    '\u6c42\u804c\u8005',
    '\u8fd0\u8425',
    '\u8001\u5e08',
    '\u5b66\u751f',
    '\u5f00\u53d1\u8005',
    '\u8bbe\u8ba1\u5e08',
    '\u56e2\u961f'
  ];
  var outputWords = [
    '\u52a9\u624b',
    '\u5de5\u5177',
    '\u9875\u9762',
    'Demo',
    'demo',
    '\u539f\u578b',
    '\u6e05\u5355',
    '\u62a5\u544a',
    '\u65b9\u6848',
    '\u7cfb\u7edf',
    '\u8f6f\u4ef6',
    '\u5e73\u53f0'
  ];
  var usageWords = [
    '\u6574\u7406',
    '\u5206\u6790',
    '\u7ba1\u7406',
    '\u751f\u6210',
    '\u8bc4\u5ba1',
    '\u6539\u5199',
    '\u51c6\u5907',
    '\u5e2e\u52a9',
    '\u534f\u52a9',
    '\u8f85\u52a9'
  ];

  var isVague = vaguePatterns.some(function (pattern) {
    return values.task.includes(pattern);
  });
  var hasGoalUnclearCue = hasPattern(values.task, /(?:\u8fd8\u6ca1\u5b9a|\u8fd8\u6ca1\u60f3\u6e05\u695a|\u5148\u6709\u4e2a\u611f\u89c9|\u6574\u7406\u4e2a\u4e1c\u897f|\u4e0d\u77e5\u9053.*(?:\u505a\u8868|PPT|\u7ed3\u8bba)|\u662f\u505a\u8868\u3001\u505a PPT \u8fd8\u662f\u5199\u4e00\u9875\u7ed3\u8bba)/i);
  var hasTargetInfo = hasAny(values.task, objectWords) || hasAny(values.task, outputWords) || hasAny(values.task, usageWords);
  var hasFlowChain = /(?:->|→|\u5148|\u518d|\u7136\u540e|\u6700\u540e)/.test(values.flow);
  var hasHandoffTerms = /(?:\u8f93\u5165|\u8f93\u51fa|\u6807\u51c6|\u9a8c\u6536|\u81f3\u5c11)/.test(values.handoff);
  var hasWasteLoop = /(?:\u8fd4\u5de5|\u53cd\u590d|\u91cd\u590d|\u6765\u56de)/.test(wasteText);
  var hasReviewLossSignal = hasPattern(wasteText, /(?:\u5fd8\u4e86\u4e3a\u4ec0\u4e48\u6539|\u6ca1\u8bb0|\u4e0b\u6b21\u8fd8\u662f|\u6765\u56de\u6298\u817e|\u6ca1\u6709\u6c89\u6dc0)/i);
  var hasHumanDecisionSignal = hasPattern(rolesText, /(?:\u6211|\u4eba|\u4eba\u5de5|HR|\u8fd0\u8425|\u5f00\u53d1|\u540c\u4e8b|\u7528\u4eba\u7ecf\u7406|\u4e3b\u7ba1|\u8d1f\u8d23\u4eba|\u8001\u5e08|\u8001\u677f).*(?:\u5224\u65ad|\u7b5b\u9009|\u9a8c\u6536|\u51b3\u5b9a|\u786e\u8ba4|\u590d\u6838|\u62cd\u677f|\u5ba1\u6838|\u68c0\u67e5|\u6700\u7ec8|\u6700\u540e\u4fee\u6539)|(?:\u5224\u65ad|\u7b5b\u9009|\u9a8c\u6536|\u51b3\u5b9a|\u786e\u8ba4|\u590d\u6838|\u62cd\u677f|\u5ba1\u6838|\u68c0\u67e5|\u6700\u7ec8|\u6700\u540e\u4fee\u6539).{0,8}(?:\u6211\u6765|\u4eba\u5de5|\u4eba\u8d1f\u8d23|HR|\u8fd0\u8425|\u5f00\u53d1|\u540c\u4e8b|\u7528\u4eba\u7ecf\u7406|\u4e3b\u7ba1|\u8d1f\u8d23\u4eba)|(?:\u4eba\u5de5\u590d\u6838|\u6700\u7ec8\u51b3\u7b56)/);
  var hasAiExecutionSignal = hasPattern(rolesText, /AI.*(?:\u751f\u6210|\u6574\u7406|\u5206\u6790|\u8f93\u51fa\u521d\u7a3f|\u63d0\u4f9b\u5907\u9009|\u8d77\u8349|\u5f52\u7c7b|\u6458\u8981|\u521d\u7b5b|\u6807\u8bb0)/i);
  var hasWrongAiDelegation = hasPattern(rolesText, /(?:AI\s*(?:\u51b3\u5b9a|\u5224\u65ad\u54ea\u4e2a\u6700\u597d|\u76f4\u63a5\u7ed9\u6700\u7ec8\u65b9\u6848|\u5168\u6743\u5b8c\u6210|\u76f4\u63a5\u505a\u5b8c)|\u4ea4\u7ed9\s*AI\s*\u5224\u65ad|\u8ba9\s*AI\s*\u5b9a)/i);
  var hasVagueRoleSignal = hasPattern(rolesText, /(?:\u4e00\u8d77\u505a|\u914d\u5408\u5b8c\u6210|AI\s*\u5e2e\u6211\u5f04|\u6211\u518d\u770b\u770b|AI\s*\u8d1f\u8d23\u5927\u90e8\u5206|\u5927\u90e8\u5206\u4ea4\u7ed9\s*AI|AI\s*\u5e2e\u6211\u505a)/i);
  var hasMissingHumanReview = hasPattern(roleContext, /(?:\u6ca1\u6709|\u6ca1).{0,8}(?:\u4eba|\u4eba\u5de5|\u8c01|\u4e13\u95e8).{0,8}(?:\u5224\u65ad|\u590d\u6838|\u786e\u8ba4|\u68c0\u67e5)|(?:\u65e0\u4eba|\u6ca1\u4eba).{0,6}(?:\u5224\u65ad|\u590d\u6838|\u786e\u8ba4|\u68c0\u67e5)/);
  var hasMissingOutputAcceptance = hasPattern(roleContext, /(?:AI.*(?:\u8f93\u51fa|\u751f\u6210|\u521d\u7a3f).{0,20}(?:\u6ca1\u6709|\u6ca1|\u6ca1\u4eba|\u65e0\u4eba).{0,8}(?:\u9a8c\u6536|\u5224\u65ad.*\u80fd\u7528|\u68c0\u67e5.*\u80fd\u7528|\u901a\u8fc7|\u4e0d\u901a\u8fc7)|(?:\u6ca1\u6709|\u6ca1|\u6ca1\u4eba|\u65e0\u4eba).{0,8}(?:\u9a8c\u6536|\u5224\u65ad.*\u80fd\u7528|\u68c0\u67e5.*\u80fd\u7528|\u901a\u8fc7|\u4e0d\u901a\u8fc7))/);
  var hasRoleBoundaryProblem = hasWrongAiDelegation || hasVagueRoleSignal || hasMissingHumanReview || (hasAiExecutionSignal && !hasHumanDecisionSignal);
  var hasHandoffInputSignal = hasPattern(handoffContext, /(?:\u8f93\u5165|\u63d0\u4f9b|\u539f\u59cb|\u804a\u5929\u8bb0\u5f55|\u6570\u636e\u6e90|\u7b80\u5386|JD|PR|\u5c97\u4f4d|\u53c2\u8003\u6587\u732e|\u6b63\u6587|\u4ee3\u7801|\u6295\u653e\u8bb0\u5f55|\u6d3b\u52a8\u6570\u636e|\u5ba2\u670d\u53cd\u9988|\u524d\u63d0|\u7ea6\u675f|\u6240\u9700\u4fe1\u606f|\u6750\u6599)/i);
  var hasHandoffOutputSignal = hasPattern(handoffText, /(?:\u8f93\u51fa|\u6458\u8981|\u8868\u683c|\u6e05\u5355|\u62a5\u544a|\u7ed3\u8bba|\u5206\u7c7b|\u5206\u6863|\u7ed3\u6784|\u5b57\u6bb5|\u4e09\u7c7b|\u9ad8[\u3001,\/ ]?\u4e2d[\u3001,\/ ]?\u4f4e|\u56db\u6bb5|\u7ed3\u679c\u5f62\u5f0f|\u6a21\u677f)/i);
  var hasHandoffAcceptanceSignal = hasPattern(handoffText, /(?:\u9a8c\u6536|\u6807\u51c6|\u81f3\u5c11|\u5fc5\u987b|\u4e0d\u80fd|\u9700\u8981\u6ee1\u8db3|\u901a\u8fc7|\u5408\u683c|\u5408\u7406|\u53ef\u7528|\u4e0d\u6f0f|\u522b\u6f0f|\u6f0f\u6389|\u51c6\u786e|\u98ce\u9669|\u4e25\u91cd|\u6765\u6e90|\u4f9d\u636e|\u5b57\u6bb5\u9f50\u5168|\u5e26.*\u539f\u56e0)/i);
  var hasHandoffOwnerSignal = hasPattern(handoffContext, /(?:(?:\u6211|\u4eba\u5de5|\u4e3b\u7ba1|\u8d1f\u8d23\u4eba|HR|\u7528\u4eba\u7ecf\u7406|\u5f00\u53d1|\u8fd0\u8425|\u8001\u5e08|\u8001\u677f).{0,10}(?:\u9a8c\u6536|\u786e\u8ba4|\u590d\u6838|\u5ba1\u6279|\u5224\u65ad|\u62cd\u677f|\u6700\u7ec8\u51b3\u5b9a|\u68c0\u67e5|\u6700\u540e\u4fee\u6539|\u7edf\u4e00\u6539|\u6700\u540e\u5904\u7406))|(?:(?:\u9a8c\u6536|\u786e\u8ba4|\u590d\u6838|\u5ba1\u6279|\u5224\u65ad|\u62cd\u677f|\u6700\u7ec8\u51b3\u5b9a|\u68c0\u67e5|\u6700\u540e\u4fee\u6539|\u7edf\u4e00\u6539|\u6700\u540e\u5904\u7406).{0,10}(?:\u6211|\u4eba\u5de5|\u4e3b\u7ba1|\u8d1f\u8d23\u4eba|HR|\u7528\u4eba\u7ecf\u7406|\u5f00\u53d1|\u8fd0\u8425|\u8001\u5e08|\u8001\u677f))/i);
  var hasHandoffFailSignal = hasPattern(handoffContext, /(?:\u4e0d\u901a\u8fc7\u65f6|\u672a\u901a\u8fc7\u65f6|\u5982\u679c.*\u4e0d\u901a\u8fc7|\u5982\u679c.*\u4e0d\u7b26\u5408|\u6709\u95ee\u9898\u65f6|\u9700\u8981\u62bd\u539f\u6587|\u62bd\u539f\u6587|\u9000\u56de|\u91cd\u505a|\u91cd\u65b0\u751f\u6210|\u91cd\u65b0\u68c0\u67e5|\u5347\u7ea7\u4eba\u5de5|\u4eba\u5de5\u786e\u8ba4)/i);
  var hasVagueAcceptanceSignal = hasPattern(handoffText, /(?:\u770b\u5f97\u61c2|\u5408\u7406\u5c31\u884c|\u5dee\u4e0d\u591a|\u81ea\u7136\u4e00\u70b9|\u50cf\u4eba\u4e00\u70b9|\u522b\u592a\u8425\u9500|\u6700\u597d|\u522b\u6f0f\u6389|\u4e0d\u592a\u5bf9|\u6709\u98ce\u9669|\u4e25\u91cd|\u80fd\u7528\u5c31\u884c)/i);
  var hasUncertaintySignal = hasPattern(handoffContext, /(?:\u7070\u533a|\u5f85\u786e\u8ba4|\u6765\u6e90\u4e0d\u786e\u5b9a|\u4e0d\u786e\u5b9a|\u6709\u95ee\u9898|\u5f02\u5e38|\u9ad8\u98ce\u9669|\u4e25\u91cd\u6295\u8bc9|\u8fb9\u754c\u60c5\u51b5)/i);
  var hasOwnerGapCue = hasPattern(handoffContext, /(?:\u8c01\u786e\u8ba4\u8fc7|\u8c01\u6765\u786e\u8ba4|\u8c01\u8d1f\u8d23\u786e\u8ba4|\u8c01\u62cd\u677f|\u8c01\u590d\u6838)/i);
  var hasConcreteOutputStructureSignal = hasPattern(handoffText, /(?:\u8868\u683c|\u6e05\u5355|\u56fa\u5b9a\u5b57\u6bb5|\u7ed3\u6784|\u5b57\u6bb5|\u4e09\u7c7b|\u56db\u6bb5|\u4ee3\u7801\u4f4d\u7f6e|\u539f\u56e0|\u6458\u8981|\u63a8\u8350\u7406\u7531|\u5339\u914d\u7b49\u7ea7|\u6d3b\u52a8\u6982\u89c8|\u6838\u5fc3\u6570\u636e|\u5f02\u5e38\u539f\u56e0|\u52a8\u4f5c\u5efa\u8bae|\u901a\u8fc7|\u4e0d\u901a\u8fc7|\u9700\u4eba\u5de5\u786e\u8ba4)/i);
  var hasVagueOutputSignal = hasPattern(handoffText, /(?:\u4e00\u4efd.*\u590d\u76d8|\u770b\u5f97\u61c2\u7684\u590d\u76d8|\u590d\u76d8\u5185\u5bb9|\u603b\u7ed3.*\u8868\u73b0|\u7ed3\u679c\u80fd\u770b\u61c2)/i);
  var handoffSignals = [
    hasHandoffInputSignal,
    hasHandoffOutputSignal,
    hasHandoffAcceptanceSignal,
    hasHandoffOwnerSignal,
    hasHandoffFailSignal
  ];
  var handoffSignalCount = handoffSignals.filter(Boolean).length;
  var shouldPreferHandoff = handoffSignalCount >= 2 && (hasHandoffAcceptanceSignal || hasHandoffOutputSignal);

  var result = {
    reasoning: ['\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'],
    confidence: CONFIDENCE.low,
    source: 'rule',
    fallback_used: true
  };

  if (taskLen < 10 || isVague || hasGoalUnclearCue || (taskLen < 16 && !hasTargetInfo)) {
    result.layer = LAYERS.goal;
    result.problem = '\u4efb\u52a1\u76ee\u6807\u8fd8\u4e0d\u591f\u6e05\u695a\uff0c\u7528\u6237\u5bf9\u8c61\u3001\u95ee\u9898\u548c\u8303\u56f4\u6ca1\u6709\u8bf4\u900f\u3002';
    result.next_action = '\u5148\u8865\u76ee\u6807';
    result.next_detail = '\u5148\u8865\u6e05\u8fd9\u4e2a\u4efb\u52a1\u7ed9\u8c01\u7528\u3001\u89e3\u51b3\u4ec0\u4e48\u95ee\u9898\u3001\u8fd9\u4e00\u8f6e\u505a\u5230\u4ec0\u4e48\u7a0b\u5ea6\u3002';
    return result;
  }

  if (hasMissingOutputAcceptance) {
    result.layer = LAYERS.handoff;
    result.problem = 'AI \u8f93\u51fa\u540e\u7684\u9a8c\u6536\u8d23\u4efb\u4e0d\u6e05\uff0c\u76ee\u524d\u6ca1\u6709\u660e\u786e\u8bf4\u8c01\u5224\u65ad\u7ed3\u679c\u662f\u5426\u80fd\u7528\u3002';
    result.next_action = '\u5148\u8865\u9a8c\u6536';
    result.next_detail = '\u5148\u8865\u6e05 AI \u8f93\u51fa\u540e\u7531\u8c01\u9a8c\u6536\u3001\u6309\u4ec0\u4e48\u6807\u51c6\u5224\u65ad\u901a\u8fc7\uff0c\u4ee5\u53ca\u4e0d\u901a\u8fc7\u65f6\u7531\u8c01\u5904\u7406\u3002';
    result.reasoning = ['AI \u8f93\u51fa\u540e\u7f3a\u5c11\u4eba\u5de5\u9a8c\u6536\u8282\u70b9', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (hasOwnerGapCue && hasHandoffOutputSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u9a8c\u6536\u8d23\u4efb\u4eba\u4e0d\u6e05\uff0c\u5f53\u524d\u5df2\u7ecf\u51fa\u73b0\u201c\u8c01\u786e\u8ba4\u8fc7\u201d\u8fd9\u7c7b\u8ffd\u95ee\uff0c\u8bf4\u660e AI \u8f93\u51fa\u540e\u8fd8\u6ca1\u6709\u56fa\u5b9a\u7684\u4eba\u5de5\u62cd\u677f\u70b9\u3002';
    result.next_action = '\u5148\u8865\u8d23\u4efb\u4eba';
    result.next_detail = '\u660e\u786e\u8c01\u8d1f\u8d23\u786e\u8ba4 AI \u8f93\u51fa\u662f\u5426\u901a\u8fc7\uff0c\u8c01\u590d\u6838\u8fb9\u754c\u6216\u4f4e\u7f6e\u4fe1\u5ea6\u7684\u7ed3\u8bba\uff0c\u4ee5\u53ca\u54ea\u4e9b\u60c5\u51b5\u9700\u8981\u5347\u7ea7\u5230\u4eba\u5de5\u62cd\u677f\u3002';
    result.reasoning = ['handoff \u5df2\u66b4\u9732\u51fa\u9a8c\u6536\u8d23\u4efb\u4eba\u7f3a\u53e3', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (hasWrongAiDelegation || (hasRoleBoundaryProblem && !shouldPreferHandoff)) {
    result.layer = LAYERS.flow;
    result.problem = hasWrongAiDelegation
      ? '\u4eba\u673a\u5206\u5de5\u4e0d\u6e05\uff0c\u5b58\u5728\u628a\u4eba\u5de5\u5224\u65ad\u3001\u53d6\u820d\u6216\u6700\u7ec8\u51b3\u7b56\u8d23\u4efb\u9519\u8bef\u5916\u5305\u7ed9 AI \u7684\u98ce\u9669\u3002'
      : '\u4eba\u673a\u5206\u5de5\u4e0d\u6e05\uff0c\u6d41\u7a0b\u91cc\u7f3a\u5c11\u660e\u786e\u7684\u4eba\u5de5\u5224\u65ad\u6216\u590d\u6838\u8282\u70b9\u3002';
    result.next_action = '\u5148\u62c6\u5206\u5de5';
    result.next_detail = '\u628a\u4efb\u52a1\u62c6\u6210 4 \u5230 6 \u6b65\uff0c\u6807\u660e\u54ea\u4e9b\u6b65\u9aa4\u7531 AI \u751f\u6210\u3001\u6574\u7406\u6216\u63d0\u4f9b\u5907\u9009\uff0c\u54ea\u4e9b\u6b65\u9aa4\u5fc5\u987b\u7531\u4eba\u8d1f\u8d23\u5224\u65ad\u3001\u9a8c\u6536\u548c\u6700\u7ec8\u51b3\u7b56\u3002';
    result.reasoning = [hasWrongAiDelegation ? '\u4eba\u5de5\u5224\u65ad\u8d23\u4efb\u88ab\u9519\u8bef\u5916\u5305\u7ed9 AI' : '\u7f3a\u5c11\u6e05\u6670\u7684\u4eba\u5de5\u5224\u65ad\u8282\u70b9', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (flowLen < 16 || (rolesLen < 10 && handoffSignalCount < 2) || (!hasFlowChain && handoffSignalCount < 2)) {
    result.layer = LAYERS.flow;
    result.problem = rolesLen < 10
      ? '\u4f60\u77e5\u9053\u60f3\u505a\u4ec0\u4e48\uff0c\u4f46\u6bcf\u4e00\u6b65\u7531\u4eba\u8fd8\u662f AI \u8d1f\u8d23\u8fd8\u6ca1\u6709\u8bf4\u6e05\u3002'
      : '\u4f60\u77e5\u9053\u60f3\u505a\u4ec0\u4e48\uff0c\u4f46\u8fd8\u6ca1\u6709\u628a\u4efb\u52a1\u62c6\u6210\u53ef\u6267\u884c\u6b65\u9aa4\u3002';
    result.next_action = '\u5148\u62c6\u6d41\u7a0b';
    result.next_detail = '\u5148\u628a\u6d41\u7a0b\u6539\u6210 4 \u5230 6 \u6b65\uff0c\u5e76\u660e\u786e\u6bcf\u4e00\u6b65\u7531 AI \u8fd8\u662f\u4eba\u5de5\u5b8c\u6210\uff0c\u4eba\u5de5\u5224\u65ad\u548c\u590d\u6838\u8282\u70b9\u4e0d\u8981\u7701\u7565\u3002';
    return result;
  }

  if ((standardizeLen < 10 || hasWasteLoop) && hasReviewLossSignal) {
    result.layer = LAYERS.review;
    result.problem = '\u5f53\u524d\u8fd4\u5de5\u4fe1\u606f\u6ca1\u6709\u88ab\u7a33\u5b9a\u6c89\u6dc0\uff0c\u5bfc\u81f4\u540c\u7c7b\u95ee\u9898\u53cd\u590d\u51fa\u73b0\u3002';
    result.next_action = '\u5148\u505a\u590d\u76d8';
    result.next_detail = '\u5148\u628a\u4e3a\u4ec0\u4e48\u6539\u3001\u88ab\u95ee\u4f4f\u7684\u70b9\u548c\u4e0b\u6b21\u600e\u4e48\u907f\u514d\u518d\u8e29\u5751\u8bb0\u5f55\u6210\u6700\u5c0f\u590d\u76d8\u8868\u3002';
    result.reasoning = ['\u8fd4\u5de5\u7ecf\u9a8c\u6ca1\u6709\u88ab\u6c89\u6dc0', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (handoffLen < 14 || handoffSignalCount <= 1 || (!hasHandoffTerms && handoffSignalCount === 0)) {
    result.layer = LAYERS.handoff;
    result.problem = '\u4ea4\u63a5\u6807\u51c6\u548c\u9a8c\u6536\u6761\u4ef6\u4e0d\u6e05\uff0c\u5f53\u524d\u8fde\u8f93\u5165\u524d\u63d0\u3001\u8f93\u51fa\u5f62\u5f0f\u6216\u9a8c\u6536\u8d23\u4efb\u90fd\u6ca1\u6709\u8bf4\u5230\u53ef\u6267\u884c\u7684\u7a0b\u5ea6\u3002';
    result.next_action = '\u5148\u8865\u9a8c\u6536';
    result.next_detail = '\u81f3\u5c11\u8865\u6e05\u8f93\u5165\u524d\u63d0\u3001\u8f93\u51fa\u5f62\u5f0f\u3001\u9a8c\u6536\u6807\u51c6\u3001\u9a8c\u6536\u8d23\u4efb\u4eba\u548c\u4e0d\u901a\u8fc7\u5904\u7406\u4e2d\u7684\u5173\u952e\u7f3a\u53e3\uff0c\u5148\u8ba9\u4ea4\u63a5\u53e3\u5f84\u53ef\u68c0\u67e5\u3002';
    result.reasoning = ['handoff \u4ecd\u505c\u7559\u5728\u7b3c\u7edf\u63cf\u8ff0', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (!hasHandoffOwnerSignal && hasHandoffOutputSignal && hasHandoffAcceptanceSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u9a8c\u6536\u8d23\u4efb\u4eba\u4e0d\u6e05\uff0cAI \u8f93\u51fa\u540e\u7f3a\u5c11\u660e\u786e\u7684\u4eba\u5de5\u786e\u8ba4\u8282\u70b9\uff0c\u540e\u9762\u5bb9\u6613\u5361\u5728\u201c\u8c01\u6765\u62cd\u677f\u201d\u4e0a\u3002';
    result.next_action = '\u5148\u8865\u8d23\u4efb\u4eba';
    result.next_detail = '\u660e\u786e\u8c01\u8d1f\u8d23\u590d\u6838\u7070\u533a\u9879\u3001\u8c01\u786e\u8ba4\u662f\u5426\u901a\u8fc7\uff0c\u4ee5\u53ca\u54ea\u4e9b\u60c5\u51b5\u5fc5\u987b\u5347\u7ea7\u5230\u4eba\u5de5\u5224\u65ad\u3002';
    result.reasoning = ['handoff \u7f3a\u5c11\u660e\u786e\u7684\u9a8c\u6536\u8d23\u4efb\u4eba', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (!hasHandoffFailSignal && hasUncertaintySignal && hasHandoffAcceptanceSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u901a\u8fc7\u6807\u51c6\u867d\u7136\u6709\u4e86\uff0c\u4f46\u4e0d\u901a\u8fc7\u5904\u7406\u4ecd\u7136\u7f3a\u5931\uff0c\u5f02\u5e38\u9879\u548c\u7070\u533a\u9879\u6ca1\u6709\u56fa\u5b9a\u5904\u7406\u8def\u5f84\u3002';
    result.next_action = '\u5148\u8865\u5f02\u5e38\u5904\u7406';
    result.next_detail = '\u8865\u6e05\u4e0d\u901a\u8fc7\u3001\u6765\u6e90\u4e0d\u786e\u5b9a\u6216\u7070\u533a\u9879\u65f6\u8be5\u9000\u56de\u3001\u8865\u6570\u636e\u3001\u62bd\u539f\u6587\u3001\u91cd\u65b0\u751f\u6210\uff0c\u8fd8\u662f\u5347\u7ea7\u4eba\u5de5\u786e\u8ba4\u3002';
    result.reasoning = ['handoff \u7f3a\u5c11\u4e0d\u901a\u8fc7\u5904\u7406\u8def\u5f84', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if ((!hasHandoffOutputSignal || (hasVagueOutputSignal && !hasConcreteOutputStructureSignal)) && hasHandoffInputSignal && hasHandoffAcceptanceSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u8f93\u51fa\u5f62\u5f0f\u4e0d\u6e05\uff0c\u5f53\u524d\u4e0d\u77e5\u9053\u6700\u7ec8\u5e94\u8be5\u4ea4\u4ed8\u6210\u4ec0\u4e48\u7ed3\u6784\uff0c\u540e\u9762\u5f88\u96be\u7a33\u5b9a\u590d\u7528\u6216\u68c0\u67e5\u3002';
    result.next_action = '\u5148\u8865\u8f93\u51fa';
    result.next_detail = '\u5b9a\u4e49\u8f93\u51fa\u8981\u7528\u4ec0\u4e48\u7ed3\u6784\u4ea4\u4ed8\uff0c\u4f8b\u5982\u6458\u8981\u3001\u8868\u683c\u3001\u56fa\u5b9a\u5b57\u6bb5\u6216\u5206\u6bb5\u6a21\u677f\uff0c\u5e76\u5199\u6e05\u6bcf\u9879\u5fc5\u542b\u5185\u5bb9\u3002';
    result.reasoning = ['handoff \u7f3a\u5c11\u56fa\u5b9a\u8f93\u51fa\u5f62\u5f0f', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (!hasHandoffInputSignal && hasHandoffOutputSignal && hasHandoffAcceptanceSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u8f93\u5165\u524d\u63d0\u4e0d\u6e05\uff0c\u867d\u7136\u77e5\u9053\u8981\u4ea4\u4ed8\u4ec0\u4e48\uff0c\u4f46\u6ca1\u6709\u5199\u6e05\u524d\u9762\u5fc5\u987b\u63d0\u4f9b\u54ea\u4e9b\u6750\u6599\u3001\u6570\u636e\u6216\u8fb9\u754c\u6761\u4ef6\u3002';
    result.next_action = '\u5148\u8865\u8f93\u5165';
    result.next_detail = '\u660e\u786e\u8f93\u5165\u524d\u5fc5\u987b\u63d0\u4f9b\u7684\u539f\u59cb\u6750\u6599\u3001\u6570\u636e\u8303\u56f4\u548c\u7ea6\u675f\u6761\u4ef6\uff0c\u907f\u514d AI \u5728\u524d\u63d0\u4e0d\u5b8c\u6574\u65f6\u76f4\u63a5\u4ea7\u51fa\u3002';
    result.reasoning = ['handoff \u7f3a\u5c11\u660e\u786e\u7684\u8f93\u5165\u524d\u63d0', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (hasVagueAcceptanceSignal && hasHandoffAcceptanceSignal) {
    result.layer = LAYERS.handoff;
    result.problem = '\u9a8c\u6536\u6807\u51c6\u4ecd\u7136\u504f\u865a\uff0c\u50cf\u201c\u770b\u5f97\u61c2\u201d\u3001\u201c\u5408\u7406\u5c31\u884c\u201d\u3001\u201c\u522b\u6f0f\u6389\u4e25\u91cd\u95ee\u9898\u201d\u8fd9\u7c7b\u8bf4\u6cd5\u8fd8\u4e0d\u8db3\u4ee5\u7a33\u5b9a\u5224\u65ad\u8f93\u51fa\u662f\u5426\u5408\u683c\u3002';
    result.next_action = '\u5148\u7ec6\u5316\u9a8c\u6536';
    result.next_detail = '\u628a\u5f53\u524d\u6a21\u7cca\u53e3\u5f84\u62c6\u6210\u53ef\u68c0\u67e5\u89c4\u5219\uff0c\u4f8b\u5982\u4e25\u91cd\u7b49\u7ea7\u600e\u4e48\u5b9a\u4e49\u3001\u54ea\u4e9b\u60c5\u51b5\u5fc5\u987b\u62bd\u539f\u6587\u3001\u54ea\u4e9b\u8f93\u51fa\u7b97\u901a\u8fc7\u3002';
    result.reasoning = ['handoff \u5df2\u6709\u65b9\u5411\u4f46\u9a8c\u6536\u6807\u51c6\u4ecd\u504f\u4e3b\u89c2', '\u5f53\u524d\u4e3a\u89c4\u5219\u56de\u9000\u7ed3\u679c'];
    return result;
  }

  if (standardizeLen < 10 || hasWasteLoop) {
    result.layer = LAYERS.review;
    result.problem = '\u5f53\u524d\u6d41\u7a0b\u5bb9\u6613\u53cd\u590d\u8fd4\u5de5\uff0c\u4f46\u8fd8\u6ca1\u6709\u5f62\u6210\u7a33\u5b9a\u7684\u590d\u76d8\u548c\u6c89\u6dc0\u673a\u5236\u3002';
    result.next_action = '\u5148\u505a\u590d\u76d8';
    result.next_detail = '\u5148\u6c89\u6dc0\u4e00\u4e2a\u6700\u5c0f\u68c0\u67e5\u6e05\u5355\u3001\u6a21\u677f\u6216 SOP\uff0c\u907f\u514d\u4e0b\u6b21\u91cd\u590d\u8e29\u5751\u3002';
    return result;
  }

  result.layer = LAYERS.ready;
  result.problem = '\u5f53\u524d\u516d\u95ee\u5df2\u7ecf\u6bd4\u8f83\u5b8c\u6574\uff0c\u53ef\u4ee5\u8fdb\u5165\u4e0b\u4e00\u6b65\u6267\u884c\u6216\u7ec6\u5316\u4ea7\u51fa\u3002';
  result.next_action = '\u8fdb\u5165\u6267\u884c';
  result.next_detail = '\u6309\u5f53\u524d\u6d41\u7a0b\u63a8\u8fdb\uff0c\u5e76\u5728\u6267\u884c\u540e\u7ee7\u7eed\u8865\u5145\u9a8c\u6536\u6807\u51c6\u548c\u590d\u76d8\u6e05\u5355\u3002';
  return result;
}

function buildUserContent(values) {
  return [
    'task:',
    values.task || '(empty)',
    '',
    'flow:',
    values.flow || '(empty)',
    '',
    'roles:',
    values.roles || '(empty)',
    '',
    'handoff:',
    values.handoff || '(empty)',
    '',
    'waste:',
    values.waste || '(empty)',
    '',
    'standardize:',
    values.standardize || '(empty)'
  ].join('\n');
}

async function callAI(values) {
  if (!HAS_NATIVE_FETCH) {
    throw new Error('Global fetch is unavailable. Please use Node.js 18+.');
  }

  var url = OPENAI_BASE_URL + '/chat/completions';
  var userContent = buildUserContent(values);
  var controller = new AbortController();
  var timer = setTimeout(function abortRequest() {
    controller.abort();
  }, 30000);

  debugLog('[AI user content]\n' + userContent);

  try {
    var response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + OPENAI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        temperature: 0.2,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent }
        ]
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      var body = '';

      try {
        body = await response.text();
      } catch (_) {
        body = '';
      }

      throw new Error('AI API returned ' + response.status + (body ? ': ' + body.slice(0, 200) : ''));
    }

    var data = await response.json();
    return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  } finally {
    clearTimeout(timer);
  }
}

function parseAIResponse(text) {
  var cleaned = (text || '').trim();
  var codeFenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (codeFenceMatch) {
    cleaned = codeFenceMatch[1].trim();
  }

  var parsed = JSON.parse(cleaned);
  var validLayers = [LAYERS.goal, LAYERS.flow, LAYERS.handoff, LAYERS.review, LAYERS.ready];
  var validConfidence = [CONFIDENCE.high, CONFIDENCE.medium, CONFIDENCE.low];

  if (validLayers.indexOf(parsed.layer) === -1) {
    throw new Error('Invalid layer: ' + parsed.layer);
  }

  return ensureResultCompleteness({
    layer: parsed.layer,
    problem: parsed.problem || '',
    next_action: parsed.next_action || '',
    next_detail: parsed.next_detail || '',
    reasoning: Array.isArray(parsed.reasoning) ? parsed.reasoning : [],
    confidence: validConfidence.indexOf(parsed.confidence) === -1 ? CONFIDENCE.medium : parsed.confidence,
    source: 'ai',
    fallback_used: false
  });
}

app.post('/api/diagnose', async function diagnoseRoute(req, res) {
  var values = normalizeValues(req.body);

  if (values.task.length < 6 || !values.flow || !values.roles || !values.handoff) {
    return res.status(400).json({
      ok: false,
      error: {
        code: 'INPUT_TOO_SHORT',
        message: '\u8bf7\u5148\u8865\u5145\u4efb\u52a1\u3001\u6d41\u7a0b\u3001\u5206\u5de5\u548c\u4ea4\u63a5\u6807\u51c6\uff0c\u518d\u751f\u6210\u8bca\u65ad\u3002'
      }
    });
  }

  if (!OPENAI_API_KEY) {
    debugLog('No OPENAI_API_KEY configured, using rule fallback');
    return res.json({ ok: true, data: fallbackDiagnose(values) });
  }

  try {
    var aiText = await callAI(values);
    debugLog('[AI raw response]\n' + aiText);

    var data = parseAIResponse(aiText);
    return res.json({ ok: true, data: data });
  } catch (err) {
    console.error('AI call failed, using rule fallback:', err.message);

    try {
      return res.json({ ok: true, data: fallbackDiagnose(values) });
    } catch (fallbackErr) {
      console.error('Fallback also failed:', fallbackErr.message);
      return res.status(503).json({
        ok: false,
        error: {
          code: 'MODEL_TIMEOUT',
          message: '\u8bca\u65ad\u670d\u52a1\u6682\u65f6\u4e0d\u53ef\u7528\u3002'
        }
      });
    }
  }
});

app.listen(PORT, function onListen() {
  logStartupDiagnostics();
  console.log('Server running at http://localhost:' + PORT);
  console.log('AI API: ' + (OPENAI_API_KEY ? 'configured (' + OPENAI_MODEL + ')' : 'NOT configured - using rule fallback'));
});
