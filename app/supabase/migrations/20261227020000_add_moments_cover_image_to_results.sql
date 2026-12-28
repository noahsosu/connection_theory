-- Expose only the current owner's existing experience image URLs to the
-- authenticated results RPC so Moments can theme cards with the chosen cover.
create or replace function public.get_customer_experience_results(p_experience_id uuid)
returns jsonb language plpgsql stable security definer set search_path = ''
as $function$
declare v_experience jsonb; v_responses jsonb;
begin
  if auth.uid() is null or public.is_platform_user_suspended() then
    raise exception 'Please sign in with an active customer account.';
  end if;
  select jsonb_build_object(
    'id', experience.id,
    'title', experience.title,
    'creatorName', experience.creator_name,
    'recipientName', experience.recipient_name,
    'experienceMode', experience.experience_mode,
    'questions', experience.questions,
    'creatorAnswers', experience.creator_answers,
    'status', experience.status,
    'publicToken', experience.public_token,
    'images', jsonb_strip_nulls(jsonb_build_object(
      'cover', experience.cover_image_url,
      'creator', experience.creator_image_url,
      'recipient', experience.recipient_image_url
    ))
  ) into v_experience
  from public.experiences as experience
  where experience.id = p_experience_id and experience.owner_id = auth.uid();

  if v_experience is null then
    raise exception 'This experience does not exist or does not belong to your account.';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', response.id,
    'recipientName', coalesce(response.respondent_name, v_experience ->> 'recipientName'),
    'answers', response.answers,
    'submittedAt', response.submitted_at,
    'finalResponse', response.final_response
  ) order by response.submitted_at desc), '[]'::jsonb)
  into v_responses
  from public.recipient_responses as response
  where response.experience_id = p_experience_id;

  return jsonb_build_object('experience', v_experience, 'responses', v_responses);
end;
$function$;
