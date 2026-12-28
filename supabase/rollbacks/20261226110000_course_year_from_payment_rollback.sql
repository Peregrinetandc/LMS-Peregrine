-- Put the previous LMS version back first, then run this. No customer row changes.
begin;
set local lock_timeout = '5s';
drop function public.grant_storefront_course_access(text, uuid, uuid, timestamptz);
CREATE FUNCTION public.grant_storefront_course_access(
  p_order_id text,
  p_user_id uuid,
  p_course_id uuid
)
RETURNS TABLE(enrollment_id uuid, access_expires_at timestamptz, already_granted boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_grant public.storefront_course_access_grants;
  v_prior_expiry timestamptz;
  v_inserted integer := 0;
  v_enrollment_id uuid;
  v_actual_expiry timestamptz;
BEGIN
  IF p_order_id IS NULL OR length(trim(p_order_id)) = 0 OR length(p_order_id) > 200
     OR p_user_id IS NULL OR p_course_id IS NULL THEN
    RAISE EXCEPTION 'Invalid course grant arguments';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(p_order_id, 0));
  IF EXISTS (SELECT FROM public.storefront_refunded_orders WHERE order_id = p_order_id) THEN
    RAISE EXCEPTION 'Course access for this order was revoked';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text || '/' || p_course_id::text, 1));
  SELECT * INTO v_grant
    FROM public.storefront_course_access_grants g
   WHERE g.order_id = p_order_id
   FOR UPDATE;

  IF FOUND THEN
    IF v_grant.revoked_at IS NOT NULL THEN
      RAISE EXCEPTION 'Course access for this order was revoked';
    END IF;
    IF v_grant.user_id <> p_user_id OR v_grant.course_id <> p_course_id THEN
      RAISE EXCEPTION 'Order id is already bound to a different course grant';
    END IF;
  ELSE
    -- Preserve dated access that this purchase did not create.
    SELECT e.access_expires_at INTO v_prior_expiry FROM public.enrollments e
     WHERE e.learner_id = p_user_id AND e.course_id = p_course_id
       AND NOT EXISTS (SELECT FROM public.storefront_course_access_grants g
         WHERE g.user_id=p_user_id AND g.course_id=p_course_id AND g.revoked_at IS NULL
           AND g.access_expires_at >= e.access_expires_at)
     FOR UPDATE;
    INSERT INTO public.storefront_course_access_grants
      (order_id, user_id, course_id, access_expires_at, prior_access_expires_at)
    VALUES
      (p_order_id, p_user_id, p_course_id, now() + interval '1 year', v_prior_expiry)
    ON CONFLICT (order_id) DO NOTHING;
    GET DIAGNOSTICS v_inserted = ROW_COUNT;
    SELECT * INTO v_grant
      FROM public.storefront_course_access_grants g
     WHERE g.order_id = p_order_id
     FOR UPDATE;
    IF v_grant.user_id <> p_user_id OR v_grant.course_id <> p_course_id THEN
      RAISE EXCEPTION 'Order id is already bound to a different course grant';
    END IF;
  END IF;

  INSERT INTO public.enrollments (course_id, learner_id, access_expires_at)
  VALUES (p_course_id, p_user_id, v_grant.access_expires_at)
  ON CONFLICT (course_id, learner_id) DO UPDATE
    SET access_expires_at = CASE
      WHEN public.enrollments.access_expires_at IS NULL THEN NULL
      ELSE greatest(public.enrollments.access_expires_at, EXCLUDED.access_expires_at)
    END
  -- Qualified: the RETURNS TABLE output column "access_expires_at" would otherwise be ambiguous.
  RETURNING public.enrollments.id, public.enrollments.access_expires_at
    INTO v_enrollment_id, v_actual_expiry;

  RETURN QUERY SELECT v_enrollment_id, v_actual_expiry, (v_inserted = 0);
END;
$$;
revoke all on function public.grant_storefront_course_access(text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.grant_storefront_course_access(text, uuid, uuid) to service_role;
commit;
