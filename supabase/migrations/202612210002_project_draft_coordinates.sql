begin;

alter table public.project_drafts
  add column longitude double precision,
  add column latitude double precision,
  add constraint project_drafts_coordinate_pair check (
    (longitude is null and latitude is null)
    or (
      longitude is not null and latitude is not null
      and longitude between -180 and 180
      and latitude between -85 and 85
    )
  );

commit;
