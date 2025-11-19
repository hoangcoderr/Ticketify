create table event_service.events
(
    id                   varchar(255)                                                                                     not null
        primary key,
    cancellation_reason  varchar(255)                                                                                     null,
    category_id          varchar(255)                                                                                     not null,
    confirmation_message text                                                                                             null,
    created_at           datetime(6)                                                                                      not null,
    description          text                                                                                             null,
    main_image_url       varchar(255)                                                                                     null,
    organizer_id         varchar(255)                                                                                     not null,
    published_at         datetime(6)                                                                                      null,
    status               enum ('DRAFT', 'PENDING_REVIEW', 'REJECTED', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'POSTPONED') not null,
    title                varchar(255)                                                                                     not null,
    updated_at           datetime(6)                                                                                      null,
    venue_id             varchar(255)                                                                                     not null,
    is_featured          bit                                                                                              not null,
    last_session_end     datetime(6)                                                                                      null
)
    row_format = DYNAMIC;

create index idx_category_id
    on event_service.events (category_id);

create index idx_last_session_end
    on event_service.events (last_session_end);

create index idx_status
    on event_service.events (status);

