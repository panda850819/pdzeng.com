const POST = /<li\b(?:(?!<\/li>)[\s\S])*?href="https:\/\/t\.me\/pdzeng_talk\/\d+"[\s\S]*?<\/li>/g;

export const withoutPosts = (html) => html.replace(POST, "");
