-- Expose account ownership and published recipient URLs to the platform-owner console.
-- The RPC remains SECURITY DEFINER and independently enforces the platform-admin role.
create or replace function public.get_platform_admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not public.is_platform_admin() then
    raise exception 'Platform administrator access is required.';
  end if;

  select jsonb_build_object(
    'stats', jsonb_build_object(
      'users', (select count(*) from auth.users where coalesce(raw_app_meta_data ->> 'role', '') <> 'admin'),
      'experiences', (select count(*) from public.experiences),
      'responses', (select count(*) from public.recipient_responses),
      'pendingQuestions', (select count(*) from public.platform_question_suggestions where status = 'pending'),
      'openReports', (select count(*) from public.platform_reports where status = 'open')
    ),
    'users', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', auth_user.id,
        'email', auth_user.email,
        'fullName', auth_user.raw_user_meta_data ->> 'full_name',
        'createdAt', auth_user.created_at,
        'experienceCount', (select count(*) from public.experiences as e where e.owner_id = auth_user.id),
        'publishedExperienceCount', (select count(*) from public.experiences as e where e.owner_id = auth_user.id and e.status = 'published'),
        'suspended', coalesce(control.suspended, false)
      ) order by auth_user.created_at desc)
      from auth.users as auth_user
      left join public.platform_user_controls as control on control.user_id = auth_user.id
      where coalesce(auth_user.raw_app_meta_data ->> 'role', '') <> 'admin'
    ), '[]'::jsonb),
    'experiences', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', experience.id,
        'ownerId', experience.owner_id,
        'publicToken', case when experience.status = 'published' then experience.public_token else null end,
        'publishedAt', experience.published_at,
        'title', experience.title,
        'ownerEmail', auth_user.email,
        'createdAt', experience.created_at,
        'status', experience.status,
        'responseCount', (select count(*) from public.recipient_responses as response where response.experience_id = experience.id)
      ) order by experience.created_at desc)
      from public.experiences as experience
      join auth.users as auth_user on auth_user.id = experience.owner_id
    ), '[]'::jsonb),
    'questionSuggestions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', suggestion.id,
        'prompt', suggestion.prompt,
        'category', suggestion.category,
        'options', suggestion.options,
        'status', suggestion.status,
        'ownerEmail', auth_user.email,
        'createdAt', suggestion.created_at
      ) order by suggestion.created_at desc)
      from public.platform_question_suggestions as suggestion
      join auth.users as auth_user on auth_user.id = suggestion.owner_id
    ), '[]'::jsonb),
    'reports', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', report.id,
        'reason', report.reason,
        'details', report.details,
        'status', report.status,
        'reporterEmail', auth_user.email,
        'createdAt', report.created_at
      ) order by report.created_at desc)
      from public.platform_reports as report
      join auth.users as auth_user on auth_user.id = report.reporter_id
    ), '[]'::jsonb),
    'questionLibrary', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', question.id,
        'prompt', question.prompt,
        'category', question.category,
        'measures', question.measures,
        'options', question.options,
        'kevinIntro', question.kevin_intro,
        'sortOrder', question.sort_order
      ) order by question.sort_order, question.id)
      from public.platform_questions as question
      where question.is_active = true
    ), '[]'::jsonb),
    'questionLibraryInitialized', exists (select 1 from public.platform_questions),
    'settings', coalesce((
      select jsonb_build_object(
        'allowRegistrations', settings.allow_registrations,
        'maintenanceMode', settings.maintenance_mode,
        'platformNotice', settings.platform_notice
      )
      from public.platform_settings as settings
      where settings.id = 1
    ), '{}'::jsonb)
  )
  into v_result;

  return v_result;
end;
$$;

grant execute on function public.get_platform_admin_overview() to authenticated;
