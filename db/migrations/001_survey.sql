CREATE TABLE survey_sessions (
 id uuid PRIMARY KEY,
 token_hash text NOT NULL CHECK (token_hash ~ '^[0-9a-f]{64}$'),
 started_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 survey_version text NOT NULL,
 source text NOT NULL CHECK (source IN ('qr','kiosk','direct','share')),
 mode text NOT NULL CHECK (mode IN ('normal','kiosk'))
);
CREATE INDEX sessions_cohort ON survey_sessions (survey_version, started_at);
CREATE TABLE survey_responses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id uuid NOT NULL UNIQUE REFERENCES survey_sessions ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 survey_version text NOT NULL,
 usage_frequency text NOT NULL CHECK (usage_frequency IN ('daily','weekly','monthly','rarely','never')),
 ai_tools text[] CHECK (cardinality(ai_tools) > 0 AND array_position(ai_tools,NULL) IS NULL AND ai_tools <@ ARRAY['chatgpt','claude','gemini','copilot','grok','perplexity','other','none','unknown']),
 use_cases text[] CHECK (cardinality(use_cases) > 0 AND array_position(use_cases,NULL) IS NULL AND use_cases <@ ARRAY['studies','work','search','writing','coding','media','ideas','planning','entertainment','companionship','other']),
 trust_level text CHECK (trust_level IN ('1','2','3','4','5','unknown')),
 primary_concern text NOT NULL CHECK (primary_concern IN ('incorrect','privacy','jobs','dependency','fraud','difficulty','environment','other','none','unknown')),
 repetition_frequency text CHECK (repetition_frequency IN ('zero','once','two_three','four_nineteen','twenty_plus','unknown')),
 cross_tool_friction text CHECK (cross_tool_friction IN ('never','rarely','sometimes','often','always','not_switching','unknown')),
 future_outlook text NOT NULL CHECK (future_outlook IN ('very_positive','positive','neutral','negative','very_negative','unknown')),
 concept_interest text NOT NULL CHECK (concept_interest IN ('very_useful','somewhat_useful','not_very_useful','not_useful','unknown')),
 age_group text NOT NULL CHECK (age_group IN ('under_16','age_16_17','age_18_19','age_20_29','age_30_49','age_50_plus','prefer_not')),
 non_usage_reason text CHECK (non_usage_reason IN ('no_need','dont_know_how','distrust','privacy','prefer_alternatives','other','unknown')),
 concern_comment text CHECK (length(concern_comment)<=300),
 future_comment text CHECK (length(future_comment)<=300),
 ai_profile text NOT NULL CHECK (ai_profile IN ('observer','mixer','everyday','explorer')),
 completion_time_seconds integer NOT NULL CHECK (completion_time_seconds >= 0),
 CHECK (age_group IN ('age_18_19','age_20_29','age_30_49','age_50_plus') OR (concern_comment IS NULL AND future_comment IS NULL))
);
CREATE INDEX responses_version_date ON survey_responses (survey_version,created_at);
-- One bounded counter per write endpoint. No IP or participant identifier.
CREATE TABLE request_windows (endpoint text PRIMARY KEY, bucket timestamptz NOT NULL, hits integer NOT NULL);
