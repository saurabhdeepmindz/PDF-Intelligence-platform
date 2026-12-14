-- Pipeline steps carry their own settings (US-PIP01-006): each step is {step, enabled, options}; the list order is the run order.
UPDATE "pipelines" SET "steps" = (
  SELECT jsonb_agg(jsonb_build_object('step', t.s, 'enabled', true, 'options', '{}'::jsonb) ORDER BY t.ord)
  FROM jsonb_array_elements_text("pipelines"."steps") WITH ORDINALITY AS t(s, ord)
) WHERE jsonb_typeof("steps"->0) = 'string';
ALTER TABLE "pipelines" ADD CONSTRAINT "pipelines_step_objects_check" CHECK (jsonb_typeof("steps"->0) = 'object');
