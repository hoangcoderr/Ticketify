create table event_service.event_sessions
(
    id                  varchar(255) not null
        primary key,
    created_at          datetime(6)  not null,
    end_datetime        datetime(6)  not null,
    event_id            varchar(255) not null,
    event_name          varchar(255) null,
    sale_end_datetime   datetime(6)  not null,
    sale_start_datetime datetime(6)  not null,
    session_name        varchar(255) not null,
    start_datetime      datetime(6)  not null,
    updated_at          datetime(6)  not null
)
    row_format = DYNAMIC;

create index idx_event_id
    on event_service.event_sessions (event_id);

