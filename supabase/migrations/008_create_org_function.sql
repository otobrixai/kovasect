-- RPC function to create an organization safely
-- Bypasses RLS to insert into organizations and organization_members atomically

CREATE OR REPLACE FUNCTION public.create_organization(
  name text,
  slug text
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_org_id uuid;
  current_user_id uuid;
  result json;
BEGIN
  current_user_id := auth.uid();
  
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- 1. Insert Organization
  INSERT INTO public.organizations (name, slug)
  VALUES (create_organization.name, create_organization.slug)
  RETURNING id INTO new_org_id;

  -- 2. Insert Admin Member
  INSERT INTO public.organization_members (organization_id, user_id, role)
  VALUES (new_org_id, current_user_id, 'admin');

  -- 3. Return the new org data
  SELECT json_build_object(
    'id', new_org_id,
    'name', name,
    'slug', slug
  ) INTO result;

  RETURN result;
END;
$$;

-- Grant access
GRANT EXECUTE ON FUNCTION public.create_organization TO authenticated;
