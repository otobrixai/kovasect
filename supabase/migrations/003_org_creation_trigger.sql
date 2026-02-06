-- Auto-create organization on user signup
-- This trigger ensures every new user gets their own organization automatically

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_org_id UUID;
  org_name TEXT;
  org_slug TEXT;
BEGIN
  -- Extract org name from user metadata, fallback to email username
  org_name := COALESCE(
    NEW.raw_user_meta_data->>'displayName',
    split_part(NEW.email, '@', 1) || '''s Organization'
  );
  
  -- Generate unique slug
  org_slug := LOWER(REPLACE(org_name, ' ', '-')) || '-' || substr(md5(random()::text), 1, 6);
  
  -- Create organization
  INSERT INTO public.organizations (name, slug)
  VALUES (org_name, org_slug)
  RETURNING id INTO new_org_id;
  
  -- Add creator as admin
  INSERT INTO public.organization_members (organization_id, user_id, role)
  VALUES (new_org_id, NEW.id, 'admin');
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't block user creation
    RAISE WARNING 'Failed to create organization for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON public.organizations TO postgres, authenticated, service_role;
GRANT ALL ON public.organization_members TO postgres, authenticated, service_role;

-- Trigger on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
